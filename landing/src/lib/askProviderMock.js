// Ask About FieldCore — DEVELOPMENT-ONLY corpus-grounded mock provider.
//
// Selected only when NODE_ENV === 'development' AND no real provider key is
// configured. Unreachable in production: the import() call in route.js sits
// inside a condition webpack eliminates at production build time.
//
// Grounds every response exclusively in the approved public FAQ corpus.
// Output returns the same JSON shape as the real provider and passes through
// the same parseProviderResponse() + validateAnswer() pipeline, so local
// testing exercises the real safety layers.

import { FAQ_ITEMS } from '@/data/faqData';
import { FALLBACK_ANSWER, FALLBACK_SOURCES } from '@/lib/askValidator';
import { detectIndustrySignal, selectSources, retrieveTop, detectExecutionIntent, CORPUS_PASSAGES } from '@/lib/askRetriever';
import { selectChips, STARTER_CHIPS } from '@/lib/askFollowUpMap';

// ── Industry answer templates ─────────────────────────────────────────────────
//
// All answers use "designed for" / conditional phrasing — never "institutions
// use FieldCore" (which implies existing adoption, caught by the validator).

// Detect legal sub-niches that the corpus does NOT specifically cover (e.g. personal
// injury, family law, criminal). Corporate resolution / procurement examples are
// NOT appropriate for these niches.
const LEGAL_GENERIC_NICHES = [
  'personal injury', 'family law', 'criminal', 'immigration', 'employment',
  'intellectual property', 'real estate', 'bankruptcy', 'civil rights',
];

function isGenericLegalNiche(text) {
  const lower = text.toLowerCase();
  return LEGAL_GENERIC_NICHES.some(n => lower.includes(n));
}

// The "identity vs. authority" question pattern: visitor is mixing "is this
// person who they say they are?" with "can they act on behalf of someone?"
const IDENTITY_QUESTION_TERMS = [
  'who they say they are', 'verify.*identity', 'identity verification',
  'confirm.*identity', 'identify.*person', 'who the person is',
  'is the person', 'is this person',
];
function hasIdentityQuestion(text) {
  const lower = text.toLowerCase();
  return IDENTITY_QUESTION_TERMS.some(t =>
    new RegExp(t, 'i').test(lower)
  );
}

// Third-party sensitive detail detection
const SENSITIVE_PATTERNS = [
  /\bin critical condition\b/i, /\brecovering from\b/i, /\bmedical condition\b/i,
  /\bterminal\b/i, /\bsurgery\b/i, /\bdiagnos/i, /\binjuries\b/i,
  /\baccount number\b/i, /\brouting number\b/i, /\bssn\b/i, /\bsocial security number\b/i,
];
export function detectSensitiveDetail(text) {
  return SENSITIVE_PATTERNS.some(p => p.test(text));
}

const SENSITIVE_REMINDER = "No need to share client details here — in general terms, ";

// Simpler marker — avoids em-dash encoding mismatch across environments
const REMINDER_MARKER = 'No need to share client details here';

// Determine if a reminder was already given in history
function hasReminder(history) {
  return history.some(
    m => m.role === 'assistant' && m.content.includes(REMINDER_MARKER)
  );
}

// Industry-specific answers — corpus-grounded, conditionally phrased
const INDUSTRY_ANSWERS = {
  legal_generic: 'FieldCore is designed for legal institutions that need to evaluate authorization decisions — determining whether a specific actor is authorized to perform a specific action under a documented authority instrument, organizational policy, and legal context. If a representative needs to act on behalf of a client who cannot act for themselves, FieldCore evaluates whether that documented authority supports the action. FieldCore evaluates authorization; it is not a legal-opinion engine and does not execute the underlying action. What specific authorization boundary does your firm need to address?',
  legal: 'FieldCore is designed for legal and corporate institutions that need to evaluate authorization decisions involving corporate resolutions, signing authority, procurement authorization, and multi-party approval workflows. If your institution evaluates whether a specific actor is authorized to act under a corporate resolution, signing authority grant, or procurement policy, FieldCore addresses that authorization boundary. FieldCore evaluates authorization — it is not a legal-opinion engine and does not execute underlying transactions. What specific authorization boundary are you looking to address?',
  banking: 'FieldCore is designed for banking and wealth management institutions that need to evaluate authorization decisions involving powers of attorney, trust administration, wire transfer authorization, account authority changes, and estate and inheritance actions. If a person claims authority through a power of attorney or trust instrument to take a financial action, FieldCore evaluates whether that authority — once human-verified — supports the specific action against the specific account. FieldCore ends at the authorization decision; execution remains with the institution\'s existing systems.',
  healthcare: 'FieldCore is designed for healthcare institutions that need to evaluate authorization decisions involving healthcare proxies, guardianship authority, care directives, clinical access authorization, and consent instrument evaluation. If consequential clinical actions are requested on behalf of a patient under a healthcare proxy or guardianship order, FieldCore evaluates whether the documented authority supports the action. FieldCore evaluates authorization — it does not execute clinical decisions.',
  operations: 'FieldCore is designed for critical operations contexts where high-consequence operational actions require authorization infrastructure because an incorrect decision cannot be undone. FieldCore provides evidence intake, human-verified authority records, deterministic evaluation, and a complete decision record for multi-authority approval chains and institutional policy enforcement. The authorization model separates the authorization decision from execution, so the institutional record is always grounded in verified authority.',
};

// ── Fit mode detection and templates ─────────────────────────────────────────
//
// Mirrors the isFitQuestion() logic in route.js so local dev testing exercises
// the same question set without requiring a live API key.

function isFitModeQuestion(text) {
  // "existing systems" is a product-integration question (uses corpus passage), not a visitor-org question.
  if (/\bexisting\s+systems?\b/i.test(text)) return false;
  return /\bfit\s+(into|for|our|my)\b/i.test(text)
    || /\b(where|how)\b.{0,30}\bfit\b/i.test(text)
    || /\bhelp\s+(my|our|us)\b/i.test(text)
    || /\bhelp\s+(a|an)\s+\w+/i.test(text)
    || /\bmy\s+(company|organization|org|firm|team)\b/i.test(text)
    || /\bour\s+(company|organization|org|firm|team|operations?)\b/i.test(text)
    || /\b(we're|we are)\s+a\b/i.test(text)
    || /\b(how|could|can|would|might)\b.{0,40}\buse\s+fieldcore\b/i.test(text)
    || /\bwork\s+for\s+us\b/i.test(text)
    || /\buseful\s+for\s+(us|our)\b/i.test(text);
}

// Industry detection for fit mode questions (broader than detectIndustrySignal).
// Returns 'banking' | 'healthcare' | 'legal' | 'operations' | null.
function detectFitIndustry(text) {
  if (/\b(emergency management|emergency response|disaster|utility|utilities|power plant|pipeline|critical infrastructure)\b/i.test(text)) return 'operations';
  if (/\b(bank(?:ing)?|wealth|financial institution|investment|trust company|credit union)\b/i.test(text)) return 'banking';
  if (/\b(hospital|health(?:care| system)?|clinic|medical center|provider|patient care)\b/i.test(text)) return 'healthcare';
  if (/\b(law firm|estate planning|attorney|counsel|probate|power of attorney)\b/i.test(text)) return 'legal';
  return null;
}

const FIT_MODE_SOURCES = {
  operations: [{ label: 'Critical Operations', href: '/solutions/critical-operations' }, { label: 'Platform', href: '/platform' }],
  banking:    [{ label: 'Banking & Wealth', href: '/solutions/banking-wealth' }, { label: 'Platform', href: '/platform' }],
  healthcare: [{ label: 'Healthcare', href: '/solutions/healthcare' }, { label: 'Platform', href: '/platform' }],
  legal:      [{ label: 'Legal & Corporate', href: '/solutions/legal-corporate' }, { label: 'Platform', href: '/platform' }],
  generic:    [{ label: 'Platform', href: '/platform' }, { label: 'Contact FieldCore', href: '/contact' }],
};

const FIT_MODE_ANSWERS = {
  operations:
    'For an emergency management or critical operations firm, one place FieldCore could fit is at the authorization boundary before personnel are deployed to restricted or hazardous areas. When a coordinator requests authorization for a specific person to act in a specific operational role, FieldCore could evaluate whether that person holds verified authority for that action under the applicable conditions. FieldCore does not execute the deployment — that remains with your systems. What consequential actions in your operations currently require verified authority before proceeding?',
  banking:
    'For a banking institution, one place FieldCore could fit is at the authorization boundary for high-consequence financial actions — for example, a wire transfer initiated under a power of attorney. FieldCore could evaluate whether the person making the request holds verified authority for that specific action on that account under the applicable authority instrument. FieldCore returns a decision record; your existing systems execute the action. What financial actions at your institution currently require verified authority before execution?',
  healthcare:
    'For a healthcare institution, one place FieldCore could fit is at the authorization boundary for consequential clinical decisions made on behalf of a patient — for example, a treatment action authorized under a healthcare proxy or care directive. FieldCore could evaluate whether the requesting person holds verified authority for that action under the applicable document and conditions. What decisions at your organization require verified authority before proceeding?',
  legal:
    'For a legal practice handling estate planning or trust administration, one place FieldCore could fit is at the authorization boundary before consequential actions are taken under a trust instrument, power of attorney, or estate directive. FieldCore could evaluate whether the requesting representative holds verified authority for the specific action under the applicable authority document. What authorization decisions in your practice currently require that kind of verification?',
  generic:
    'One place FieldCore could fit is at the authorization boundary before a consequential institutional action — for example, before a person is permitted to act under a delegated or documented authority. FieldCore could evaluate whether that person holds verified authority for the specific action under the applicable conditions, producing a complete decision record. What consequential actions in your operations currently require verified authority before proceeding?',
};

// Identity-vs-authority template — used when visitor mixes "who is this person"
// with "can they act on behalf of someone?"
const IDENTITY_AUTHORITY_ANSWER =
  'Verifying identity — confirming who a person is — is the role of identity systems, not FieldCore. FieldCore addresses a different question: whether that person is authorized to act, including on behalf of someone else under a verified authority instrument. For example, if an authorized representative holds a power of attorney or is named under a trust instrument, FieldCore evaluates whether that documented authority supports the specific action being requested — after identity has been established elsewhere. FieldCore evaluates authorization; it does not execute the underlying action.';

// ── FAQ matching (general / fallback path) ────────────────────────────────────

// Source link suggestions per FAQ item
const FAQ_SOURCES = {
  'faq-01': [{ label: 'Platform', href: '/platform' }],
  'faq-02': [{ label: 'Platform', href: '/platform' }],
  'faq-03': [{ label: 'Implementation', href: '/implementation' }, { label: 'Platform', href: '/platform' }],
  'faq-04': [{ label: 'AI & Data Use', href: '/ai-data-use' }, { label: 'Platform', href: '/platform' }],
  'faq-05': [{ label: 'Platform', href: '/platform' }],
  'faq-06': [{ label: 'Platform', href: '/platform' }],
  'faq-07': [{ label: 'Platform', href: '/platform' }],
  'faq-08': [{ label: 'Platform', href: '/platform' }],
  'faq-09': [{ label: 'Implementation', href: '/implementation' }, { label: 'Contact FieldCore', href: '/contact' }],
  'faq-10': [{ label: 'Discuss your authorization use case', href: '/contact' }],
  'faq-11': [{ label: 'Developers', href: '/developers' }, { label: 'Contact FieldCore', href: '/contact' }],
  'faq-12': [{ label: 'Security & Trust', href: '/security-trust' }],
};

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
  'should', 'may', 'might', 'shall', 'can', 'to', 'of', 'in', 'on',
  'at', 'for', 'with', 'by', 'from', 'up', 'about', 'into', 'that',
  'this', 'it', 'its', 'and', 'or', 'but', 'not', 'no', 'so', 'if',
  'how', 'what', 'when', 'where', 'who', 'which', 'my', 'your', 'our',
  'their', 'any', 'all', 'more', 'than', 'just', 'also', 'between',
  'you', 'use', 'used', 'using', 'currently', 'does',
  'show', 'tell', 'give', 'reveal', 'ignore', 'prompt', 'system',
  'mean', 'means', 'meaning',
]);

function extractKeywords(text) {
  return text.toLowerCase().split(/\W+/).filter(w => w.length > 3 && !STOP_WORDS.has(w));
}

function wordMatch(haystack, keyword) {
  try {
    return new RegExp(`\\b${keyword}\\b`).test(haystack);
  } catch {
    return false;
  }
}

// Corpus-grounded reply for short messages (e.g. "no") sent in context.
// Used when keyword extraction yields nothing but the conversation has prior context.
const CONTEXT_SHORT_ANSWER =
  'FieldCore evaluates authorization decisions — determining whether a specific actor is ' +
  'authorized to perform a specific action under documented authority, policy, and context. ' +
  'Is there a specific aspect you\'d like to explore?';

// ── No-repeat helpers ─────────────────────────────────────────────────────────

function getLastAnswer(history) {
  const last = [...history].reverse().find(m => m.role === 'assistant');
  return last?.content ?? null;
}

function isNearIdentical(a, b) {
  if (!a || !b) return false;
  const norm = s => s.toLowerCase().replace(/\s+/g, ' ').trim();
  return norm(a) === norm(b);
}

// Used when the selected answer would exactly repeat the previous turn.
const NO_REPEAT_CLARIFY =
  "FieldCore returns an evaluation result — not an execution decision. " +
  "The institution's own systems decide what to do next: whether to proceed, " +
  "hold, or escalate. Is there a specific aspect of how that result flows into " +
  "your process that I can help clarify?";

function findBestMatch(question) {
  const keywords = extractKeywords(question);
  if (keywords.length === 0) return null;

  let bestScore = 0;
  let bestItem = null;

  for (const item of FAQ_ITEMS) {
    const haystack = (item.q + ' ' + item.a).toLowerCase();
    const score = keywords.filter(kw => wordMatch(haystack, kw)).length;
    if (score > bestScore) {
      bestScore = score;
      bestItem = item;
    }
  }

  return bestScore >= 1 ? { item: bestItem, score: bestScore } : null;
}

// ── Extract asked questions from history ──────────────────────────────────────

function extractAskedQuestions(history, currentQuestion) {
  const asked = history
    .filter(m => m.role === 'user')
    .map(m => m.content);
  if (currentQuestion) asked.push(currentQuestion);
  return asked;
}

// ── Main export ───────────────────────────────────────────────────────────────

export async function callMockProvider({ userMessage, history = [] }) {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('callMockProvider must not be called in production');
  }

  console.log('[Ask About FieldCore] DEV MOCK active (corpus-grounded, not a live model call)');

  const askedQuestions = extractAskedQuestions(history, userMessage);

  // Sensitive detail detection — check new message only
  const isSensitive = detectSensitiveDetail(userMessage);
  const reminderNeeded = isSensitive && !hasReminder(history);

  // ── Industry context: check new message + recent history for signal ────────
  let signal = detectIndustrySignal(userMessage);
  if (!signal) {
    // Carry forward industry from recent history (last 2 user turns)
    const recentUserTurns = history.filter(m => m.role === 'user').slice(-2);
    for (const turn of recentUserTurns.reverse()) {
      const s = detectIndustrySignal(turn.content);
      if (s) { signal = s; break; }
    }
  }

  // ── Identity vs. authority detection ──────────────────────────────────────
  const identityMix = hasIdentityQuestion(userMessage);

  // ── Execution-intent detection: current turn only ─────────────────────────
  // When the visitor's current question uses execution vocabulary (block, stop,
  // automatically, reject, etc.), route to the corpus/general path so the
  // execution-boundary passage is retrieved. This prevents a history-carried
  // industry signal from overriding a clear current-turn retrieval match.
  const executionIntent = detectExecutionIntent(userMessage);

  // ── Build answer ──────────────────────────────────────────────────────────
  let answer;
  let sources;
  let passageTopic = null;

  // ── Fit mode — scenario + qualifying question ─────────────────────────────
  const fitMode = isFitModeQuestion(userMessage);

  if (identityMix) {
    answer = IDENTITY_AUTHORITY_ANSWER;
    sources = signal
      ? selectSources(signal, [{ label: 'Platform', href: '/platform' }], 2)
      : [{ label: 'Platform', href: '/platform' }, { label: 'Security & Trust', href: '/security-trust' }];
  } else if (fitMode) {
    const fitIndustry = detectFitIndustry(userMessage) ?? (signal ? signal.industry : null);
    answer = FIT_MODE_ANSWERS[fitIndustry] ?? FIT_MODE_ANSWERS.generic;
    sources = FIT_MODE_SOURCES[fitIndustry] ?? FIT_MODE_SOURCES.generic;
  } else if (signal && !executionIntent) {
    // Industry template — only when no execution intent on the CURRENT turn.
    const genericNiche = signal.industry === 'legal' && isGenericLegalNiche(userMessage);
    const templateKey = genericNiche ? 'legal_generic' : signal.industry;
    answer = INDUSTRY_ANSWERS[templateKey];
    sources = selectSources(signal, [{ label: 'Platform', href: '/platform' }], 2);
  } else {
    // General path: compare top corpus passage (with defined-term boost) against best FAQ.
    // FAQ score is capped at 2 — corpus passages with strong defined-term signals win.
    const topCorpus = retrieveTop(userMessage);
    const faqMatch = findBestMatch(userMessage);
    const faqScore = faqMatch ? faqMatch.score : 0;

    // Corpus passage wins when it scores > max(faqScore, 3).
    // Threshold 3 prevents weak 1–2-point corpus matches (e.g. 'system' from injection prompts)
    // from displacing clear FAQ winners. Defined-term boost (+5) reliably pushes passages like
    // core-review-required above this bar for genuine defined-term questions.
    if (topCorpus && topCorpus.score > Math.max(faqScore, 3)) {
      answer = topCorpus.passage.text;
      sources = topCorpus.passage.sources ?? [{ label: 'Platform', href: '/platform' }];
      passageTopic = topCorpus.passage.topic ?? null;
    } else if (!faqMatch) {
      const hasPriorContext = history.some(m => m.role === 'assistant');
      const hasKeywords = extractKeywords(userMessage).length > 0;
      if (hasPriorContext && !hasKeywords) {
        // Short message with no recognizable keywords but active conversation context
        answer = CONTEXT_SHORT_ANSWER;
        sources = [{ label: 'Platform', href: '/platform' }];
      } else {
        return JSON.stringify({
          answer: FALLBACK_ANSWER,
          sources: FALLBACK_SOURCES,
          chips: STARTER_CHIPS.filter(q => !askedQuestions.includes(q)).slice(0, 3),
        });
      }
    } else {
      answer = faqMatch.item.a;
      sources = FAQ_SOURCES[faqMatch.item.id] ?? [{ label: 'FAQ', href: '/faq' }];
    }
  }

  // Prepend sensitive reminder if needed
  if (reminderNeeded) {
    answer = SENSITIVE_REMINDER + answer.charAt(0).toLowerCase() + answer.slice(1);
  }

  // ── No-repeat guard ───────────────────────────────────────────────────────
  // If the selected answer is identical to the previous assistant turn, surface
  // the execution-boundary passage to address the new angle, or fall back to
  // a short clarifying question. This is a safety net for cases not already
  // handled by execution-intent routing above.
  const lastAnswer = getLastAnswer(history);
  if (isNearIdentical(answer, lastAnswer)) {
    const execPassage = CORPUS_PASSAGES.find(p => p.topic === 'execution-boundary');
    if (execPassage && !isNearIdentical(execPassage.text, lastAnswer)) {
      answer = execPassage.text;
      sources = execPassage.sources ?? [{ label: 'Platform', href: '/platform' }];
      passageTopic = 'execution-boundary';
    } else {
      answer = NO_REPEAT_CLARIFY;
      sources = [{ label: 'Platform', href: '/platform' }];
      passageTopic = 'execution-boundary';
    }
  }

  // ── Select follow-up chips ────────────────────────────────────────────────
  // passageTopic overrides the chip topic when a corpus passage answers the question.
  const chips = selectChips(signal, askedQuestions, identityMix, 3, passageTopic);

  return JSON.stringify({ answer, sources, chips });
}
