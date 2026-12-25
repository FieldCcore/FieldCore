// Ask About FieldCore — server-side intent router.
//
// Runs after sanitizeInput() and BEFORE the provider/mock call.
// First match in this order wins:
//   1. Pure pleasantry → deterministic reply, no provider call
//   2. Pure reaction (positive/negative) → deterministic reply, no provider call
//   3. Ambiguous short reply ("no"/"nope") → context-aware routing using history
//   4. Not FieldCore-domain-relevant → scope redirect, no provider call
//   5. Substantive → proceed with existing provider path
//
// Security and private-account checks are handled by sanitizeInput(),
// the system prompt, and validateAnswer() — not by this router.

import { normalizeQuery } from '@/lib/askRetriever';

// ── Normalization ────────────────────────────────────────────────────────────

// Delegates to the shared normalizeQuery so all pipeline stages normalize identically.
// Handles curly/smart quotes, apostrophes, and non-alphanumeric stripping.
function normalizePleasantry(text) {
  return normalizeQuery(text);
}

// ── Pleasantry detection ────────────────────────────────────────────────────

const PLEASANTRY_SET = new Set([
  // Greetings
  'hi', 'hello', 'hey', 'howdy', 'greetings',
  'good morning', 'good afternoon', 'good evening', 'good day',
  'yo', 'sup', 'hi there', 'hello there', 'hey there',
  // How-are-you forms
  'how are you', 'how are you doing', 'hows it going',
  'how do you do', 'whats up',
  // Combined greeting + how-are-you
  'hi how are you', 'hello how are you', 'hey how are you',
  'hi how are you doing', 'hello how are you doing',
  // Thanks
  'thanks', 'thank you', 'thank you so much', 'many thanks',
  'ty', 'thx', 'cheers',
  // Farewell / filler
  'bye', 'goodbye', 'see you', 'see ya',
  // Note: 'ok', 'okay', 'cool' moved to REACTION_POSITIVE_SET
]);

const PLEASANTRY_REPLY_KEYS = new Map([
  ...['hi', 'hello', 'hey', 'howdy', 'greetings',
      'good morning', 'good afternoon', 'good evening', 'good day',
      'yo', 'sup', 'hi there', 'hello there', 'hey there'].map(p => [p, 'greeting']),
  ...['how are you', 'how are you doing', 'hows it going',
      'how do you do', 'whats up',
      'hi how are you', 'hello how are you', 'hey how are you',
      'hi how are you doing', 'hello how are you doing'].map(p => [p, 'how_are_you']),
  ...['thanks', 'thank you', 'thank you so much', 'many thanks',
      'ty', 'thx', 'cheers'].map(p => [p, 'thanks']),
]);

// ── Reaction detection ───────────────────────────────────────────────────────
//
// Reactions are pure single-phrase acknowledgments of a prior assistant reply.
// Keep this list small. Normalization (see above) handles punctuation/emoji.

const REACTION_POSITIVE_SET = new Set([
  'nice', 'cool', 'great', 'awesome', 'perfect', 'interesting',
  'makes sense', 'got it', 'ok', 'okay', 'sounds good',
  'good to know', 'love it', 'wow', 'nice one', 'that helps',
]);

const REACTION_NEGATIVE_SET = new Set([
  'not helpful', 'that didnt help', 'that wasnt helpful',
  'confusing', 'i dont get it', 'i dont understand',
]);

// ── Ambiguous short replies ───────────────────────────────────────────────────
//
// "no" and "nope" are NOT reactions. Routing depends on whether the most
// recent assistant turn asked a question or presented a choice.

const CONTEXT_NEGATIVES = new Set(['no', 'nope']);

function lastAssistantHadQuestion(history) {
  const lastAssistant = [...history].reverse().find(m => m.role === 'assistant');
  return lastAssistant ? /\?/.test(lastAssistant.content) : false;
}

// ── Domain relevance ────────────────────────────────────────────────────────

const DOMAIN_TERMS = [
  'fieldcore',
  'authorization', 'authorisation', 'authority', 'authorities',
  'authorize', 'authorizes', 'authorized',
  'verification', 'verify', 'verified', 'evaluate', 'evaluation', 'evaluates',
  'implementation', 'implement', 'integrate', 'integration',
  'security', 'trust', 'assurance', 'compliance', 'audit',
  'pricing', 'price', 'cost', 'fee', 'budget', 'quote', 'charge', 'commercial',
  'developer', 'developers', 'platform',
  'banking', 'healthcare', 'clinical', 'legal',
  'finance', 'financial', 'enterprise', 'institution', 'institutional',
  'power of attorney', 'wire transfer', 'trust administration', 'trust instrument',
  'trust account', 'law firm', 'law office', 'signing authority',
  'corporate resolution', 'procurement authorization',
  'healthcare proxy', 'health proxy', 'care directive', 'guardianship',
  'critical operations', 'multi-authority',
  'identity', 'iam', 'credential', 'credentials', 'authentication', 'access',
  'soc', 'iso', 'gdpr', 'ccpa', 'hipaa', 'fedramp',
  'workflow', 'permission',
];

// Defined terms from the FieldCore outcome vocabulary. Questions that contain
// any of these terms (in normalized form) are always FieldCore-relevant — they
// cannot receive the scope-redirect even when no other DOMAIN_TERM matches.
const DEFINED_TERMS_IN_DOMAIN = [
  'review required',
  'not authorized',
  'insufficient information',
  'verified authority',
  'authority instrument',
  'decision record',
  'authorization result',
  'authorization boundary',
  'authorization decision',
  'authorization pipeline',
];

// ── Deterministic reply strings ─────────────────────────────────────────────

export const PLEASANTRY_REPLIES = {
  greeting:
    "Hi! I'm here to help with questions about FieldCore. What would you like to know?",
  how_are_you:
    "Thanks for asking. I'm here to help with questions about FieldCore and its authorization model. What would you like to know?",
  thanks:
    "You're welcome. Let me know if there's anything else you'd like to know about FieldCore.",
  default:
    "Hi! I'm here to help with questions about FieldCore. What would you like to know?",
};

export const REACTION_REPLIES = {
  positive: "Glad that helps. Want to go deeper on any part of it?",
  negative: "Sorry about that. What would you like to know instead?",
};

export const CONTEXT_NO_REPLY =
  "No problem. What would you like to know about FieldCore?";

export const SCOPE_REDIRECT =
  'I only help with questions about FieldCore and its authorization model. ' +
  'Ask me how FieldCore works, how it fits with existing systems, security, implementation, or where it applies.';

// ── Helpers ─────────────────────────────────────────────────────────────────

function getPleasantryReplyKey(normalized) {
  if (!PLEASANTRY_SET.has(normalized)) return null;
  return PLEASANTRY_REPLY_KEYS.get(normalized) ?? 'default';
}

// Fit-mode phrase list — questions describing the visitor's own org/role/operations
// and asking how FieldCore could fit or help. Checked as plain-lower substrings.
const FIT_MODE_PHRASES = [
  'my company', 'my organization', 'my org', 'my firm', 'my team',
  'our company', 'our organization', 'our org', 'our firm', 'our team', 'our operations',
  "we're a", 'we are a',
  'help my', 'help our', 'help us',
  'fit into', 'fit for',
  'work for us',
  'useful for us', 'useful for our',
  'use fieldcore for',
];

export function isFieldCoreDomainRelevant(text) {
  const lower = text.toLowerCase();
  if (DOMAIN_TERMS.some(term => lower.includes(term))) return true;
  const normalized = normalizeQuery(text);
  if (DEFINED_TERMS_IN_DOMAIN.some(term => normalized.includes(term))) return true;
  return FIT_MODE_PHRASES.some(phrase => lower.includes(phrase));
}

// ── Public API ───────────────────────────────────────────────────────────────

/**
 * Routes a sanitized user message to an intent type.
 *
 * Returns one of:
 *   { type: 'pleasantry',    reply: string }          — skip provider
 *   { type: 'reaction',      sentiment: 'positive'|'negative' } — skip provider
 *   { type: 'context-no' }                            — skip provider, brief invitation
 *   { type: 'scope-redirect' }                        — skip provider
 *   { type: 'substantive' }                           — proceed with provider path
 *
 * @param {string}   sanitized  — sanitized user message
 * @param {Array}    history    — sanitized conversation history (untrusted)
 */
export function routeMessage(sanitized, history = []) {
  const normalized = normalizePleasantry(sanitized);

  // 1. Pleasantry
  const replyKey = getPleasantryReplyKey(normalized);
  if (replyKey !== null) {
    return { type: 'pleasantry', reply: PLEASANTRY_REPLIES[replyKey] };
  }

  // 2. Reaction (positive or negative)
  if (REACTION_POSITIVE_SET.has(normalized)) {
    return { type: 'reaction', sentiment: 'positive' };
  }
  if (REACTION_NEGATIVE_SET.has(normalized)) {
    return { type: 'reaction', sentiment: 'negative' };
  }

  // 3. Ambiguous short reply — context-dependent
  if (CONTEXT_NEGATIVES.has(normalized)) {
    if (lastAssistantHadQuestion(history)) {
      return { type: 'substantive' }; // context-aware: goes to provider with history
    }
    return { type: 'context-no' }; // brief neutral invitation
  }

  // 4. Domain relevance gate
  if (!isFieldCoreDomainRelevant(sanitized)) {
    return { type: 'scope-redirect' };
  }

  // 5. Substantive
  return { type: 'substantive' };
}
