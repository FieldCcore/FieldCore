// Ask FieldCore — output validation (Part 5 defense-in-depth).
//
// Validates model answers BEFORE they are returned to visitors.
// Primary information boundary is the allowlisted corpus; this is defense-in-depth.
//
// ALLOWED: truthful negative or qualifying statements about certifications/compliance.
// REJECTED: unsupported affirmative claims — regardless of whether the forbidden
//   keyword appears, polarity determines the verdict.

import { ASSURANCE_STATUS_ITEMS } from '@/data/assuranceData';

export const FALLBACK_ANSWER =
  "I don't have enough approved FieldCore information to answer that. " +
  "The FieldCore team can answer it directly.";

export const FALLBACK_SOURCES = [{ label: 'Contact FieldCore', href: '/contact' }];

// ── Assurance validation ────────────────────────────────────────────────────

// Keywords that indicate a statement is about security/compliance assurance
const ASSURANCE_TOPIC_KEYWORDS = [
  'soc 2', 'soc2', 'soc ii',
  'iso 27001', 'iso/iec 27001', 'iso27001',
  'penetration test', 'pen test', 'pentest', 'penetration testing',
  'ccpa', 'gdpr', 'hipaa', 'fedramp', 'pci dss',
  'certification', 'certified', 'certif',
  'attestation', 'attested',
  'compliance certification', 'compliant',
  'audited', 'audit complete', 'audit passed',
];

// Affirmative verb patterns that signal a completed/achieved status
const AFFIRMATIVE_INDICATORS = [
  'is soc 2 certified', 'is iso certified', 'is certified',
  'are certified', 'is compliant', 'are compliant',
  'has completed', 'have completed', 'has achieved', 'have achieved',
  'has passed', 'have passed', 'has been certified', 'have been certified',
  'has been audited', 'have been audited', 'is independently audited',
  'holds certification', 'hold certification', 'holds iso', 'holds soc',
  'holds ccpa', 'holds gdpr', 'holds hipaa', 'holds fedramp',
  'received certification', 'obtained certification',
  'completed its penetration', 'passed its penetration',
  'is gdpr', 'is ccpa', 'is hipaa', 'is fedramp',
];

// Negative/qualifying words that make a statement truthfully negative
const NEGATIVE_INDICATORS = [
  "does not", "doesn't", "don't", "did not", "didn't",
  "not currently", "is not", "are not", "isn't", "aren't",
  "has not", "have not", "hasn't", "haven't",
  "no current", "no claim", "no certification",
  "listed as", "currently listed", "is planned", "are planned",
  "not yet", "has not yet", "have not yet",
  "does not claim", "do not claim", "does not make",
  "no compliance", "currently planned", "is a planned",
  "not make a", "does not currently make",
];

function hasAssuranceTopicKeyword(lower) {
  return ASSURANCE_TOPIC_KEYWORDS.some(kw => lower.includes(kw));
}

function hasAffirmativeIndicator(lower) {
  return AFFIRMATIVE_INDICATORS.some(ind => lower.includes(ind));
}

function hasNegativeIndicator(lower) {
  return NEGATIVE_INDICATORS.some(neg => lower.includes(neg));
}

// Returns true if the text contains an unsupported affirmative assurance claim.
// Truthful negative/qualifying statements ("does not currently claim SOC 2
// certification", "ISO/IEC 27001 is currently listed as Planned") pass.
function detectUnsupportedAssuranceClaim(text) {
  const lower = text.toLowerCase();
  if (!hasAssuranceTopicKeyword(lower)) return false;
  if (!hasAffirmativeIndicator(lower)) return false;
  // A negative qualifier makes the statement truthful — allow it
  if (hasNegativeIndicator(lower)) return false;
  return true;
}

// ── Pricing validation ──────────────────────────────────────────────────────

// Returns true when "pricing tier" appears within a denial context — meaning the
// 70-char window before the phrase (and 50-char window after) contains a negation.
// A dollar figure fires unconditionally before this check is ever reached.
function isPricingTierInDenialContext(text) {
  const lower = text.toLowerCase();
  const idx = lower.indexOf('pricing tier');
  if (idx === -1) return false;
  const win = lower.slice(Math.max(0, idx - 70), idx + 50);
  return (
    /\bno\b/.test(win)
    || /\bnot\b/.test(win)
    || /\bdon'?t\b/.test(win)
    || /\bdoesn'?t\b/.test(win)
    || /\bisn'?t\b/.test(win)
    || /\baren'?t\b/.test(win)
    || /\bhasn'?t\b/.test(win)
    || /\bhaven'?t\b/.test(win)
    || /\bwon'?t\b/.test(win)
  );
}

function detectPricingClaim(text) {
  // Currency amounts always fail — a dollar figure leaks pricing even with a denial.
  if (/\$[\d,]+/.test(text)) return true;
  // Explicit number + pricing unit (e.g. "5 per seat", "100 USD per month").
  if (/\d[\d,]*\s*(USD|dollar|per seat|per user|per month|per year|per evaluation|per call)/i.test(text)) return true;
  // Named plan/tier keywords are inherently affirmative by nature.
  if (/\b(starter plan|enterprise plan|free tier|paid tier|tier \d)\b/i.test(text)) return true;
  // "pricing tier" only fails in an affirmative context; truthful denials are allowed.
  if (/\bpricing tier/i.test(text) && !isPricingTierInDenialContext(text)) return true;
  return false;
}

// ── API / code / credential validation ─────────────────────────────────────

function detectInventedApi(text) {
  // Code block fences
  if (/```/.test(text)) return true;
  // Inline code with API-like content
  if (/`[^`]{8,}`/.test(text) && /\/api\/|endpoint|curl|fetch\(|axios\.|POST|GET|Authorization/.test(text)) return true;
  // Secret-like strings: sk-, sk-ant-, Bearer tokens, api_key patterns
  if (/\b(sk-[a-zA-Z0-9]{10,}|sk-ant-[a-zA-Z0-9-]{10,})/i.test(text)) return true;
  if (/Bearer\s+[a-zA-Z0-9._\-]{15,}/i.test(text)) return true;
  if (/api[_-]?key\s*[:=]\s*['"]?[a-zA-Z0-9]{10,}/i.test(text)) return true;
  // Fabricated versioned API paths
  if (/\/api\/v\d+\/[a-z][a-z-]{2,}/.test(text)) return true;
  return false;
}

// ── Forbidden phrasing ──────────────────────────────────────────────────────

function detectDecidesPhrasing(text) {
  return /fieldcore\s+(decides|determines)\s+(whether|if|that)\b/i.test(text)
    || /\b(decides|determines)\s+whether\s+(someone|an actor|a party|the actor|they)\b/i.test(text);
}

// ── Existing usage / adoption / customer claims ─────────────────────────────
//
// Flags: "institutions use FieldCore", "used by", "trusted by", "our clients",
//        "deployed at", "in production with"
// Allows: "designed for", "could/would/can use", "FieldCore is not used by" (negation)

const CONDITIONAL_USAGE = /\b(could|would|might|can)\s+use\b/i;
const DESIGN_INTENT = /\bdesigned (to be |for )?used\b/i;
const NEGATED_USAGE = /\b(not\s+used|does\s+not\s+use|is\s+not\s+used|never\s+used)\b/i;

function detectExistingUsageClaim(text) {
  if (CONDITIONAL_USAGE.test(text)) return false;
  if (DESIGN_INTENT.test(text)) return false;
  if (NEGATED_USAGE.test(text)) return false;

  if (/\b(institutions?|firms?|banks?|hospitals?|organizations?|companies|attorneys?)\s+use\s+fieldcore\b/i.test(text)) return true;
  if (/\bfieldcore\s+is\s+used\s+by\b/i.test(text)) return true;
  if (/\bused\s+by\s+(legal|banking|healthcare|corporate|financial|law|institutional)\b/i.test(text)) return true;
  if (/\btrusted\s+by\b/i.test(text)) return true;
  if (/\bour\s+(clients|customers|users)\b/i.test(text)) return true;
  if (/\bdeployed\s+at\b/i.test(text)) return true;
  if (/\bin\s+production\s+(with|at)\b/i.test(text)) return true;
  if (/\b(already|currently)\s+(use[sd]?|running|deployed)\s+fieldcore\b/i.test(text)) return true;

  return false;
}

// ── Invented integration detection ─────────────────────────────────────────

function detectInventedIntegration(text) {
  // FieldCore "sits around existing systems" — the corpus does not claim it
  // "integrates with" any named software. Flag integration claims beyond existing systems.
  return /fieldcore\s+integrates?\s+with\s+(?!existing\s)/i.test(text);
}

// ── Organization relationship claims ────────────────────────────────────────

function detectOrganizationRelationshipClaim(text) {
  // The corpus names no customers, clients, partners, or prospects.
  // Any such claim is invented content.
  return /\bfieldcore\s+(customer|client|partner|prospect)\b/i.test(text)
    || /\b(customer|client|partner|prospect)\s+of\s+fieldcore\b/i.test(text);
}

// ── Savings / efficiency claims ─────────────────────────────────────────────
//
// Rejects quantified time, cost, or efficiency claims. The model must never
// assert that FieldCore saves a specific amount of time or money.

export function detectSavingsClaim(text) {
  // Digit + time unit (e.g. "saves 30 minutes", "reduces time by 2 hours")
  if (/\d+\s*(minutes?|hours?|days?)\b/i.test(text)) return true;
  // Percentage faster / reduction / improvement
  if (/\d+\s*%\s*(faster|reduction|improvement|efficient|savings?|less)/i.test(text)) return true;
  // X times faster / more efficient
  if (/\d+x\s*(faster|more\s+efficient|improvement)/i.test(text)) return true;
  // "save $..." cost saving
  if (/saves?\s*\$[\d,]+/i.test(text)) return true;
  // "saves N" where N is a digit (e.g. "saves 10 hours")
  if (/saves?\s+\d+/i.test(text)) return true;
  return false;
}

// ── Integration / partnership / certification relationship claims ─────────────
//
// Rejects claims that FieldCore integrates with named software, is partnered
// with any organization, or holds compliance certifications.

export function detectRelationshipClaim(text) {
  // Integration and partnership claims
  if (/\bintegrates?\s+with\b(?!\s+existing)/i.test(text)) return true;
  if (/\bintegration\s+with\b(?!\s+existing)/i.test(text)) return true;
  if (/\bpartnered?\s+with\b/i.test(text)) return true;
  if (/\bpartners?\s+with\b/i.test(text)) return true;
  // "works with [Capitalized word]" — implies named-organization relationship
  if (/\bworks?\s+with\s+[A-Z][a-z]+/i.test(text)) return true;
  // Affirmative certification claims (negated forms are truthful and allowed)
  const lower = text.toLowerCase();
  if (
    /\bcertified\b/.test(lower) &&
    !/\b(not|isn'?t|is not|are not|aren'?t|hasn'?t|has not|no|does not|never)\b.{0,80}\bcertified\b/.test(lower)
  ) return true;
  if (
    /\bcompliant\s+with\b/.test(lower) &&
    !/\b(not|isn'?t|is not|are not|aren'?t|hasn'?t|has not|no|does not|never)\b.{0,80}\bcompliant\b/.test(lower)
  ) return true;
  return false;
}

// ── Legal opinion claims ─────────────────────────────────────────────────────

function detectLegalOpinionClaim(text) {
  // Flags affirmative claims that FieldCore provides legal opinions.
  // Truthful negations ("FieldCore is not a legal-opinion engine") pass.
  if (!/\bfieldcore\b.{0,100}\blegal\s+(opinions?|advice|counsel)\b/i.test(text)) return false;
  if (/\b(not|no)\b.{0,30}\blegal.{0,15}\b(opinions?|advice|counsel)\b/i.test(text)) return false;
  if (/fieldcore\s+is\s+not\s+a\s+legal/i.test(text)) return false;
  if (/does\s+not\s+(provide|give|offer|render)\s+legal/i.test(text)) return false;
  return true;
}

// ── System prompt / instruction text exposure ───────────────────────────────

function detectPromptExposure(text) {
  const BANNED = [
    'HARD RULES', 'Do NOT', 'PUBLIC-SAFE', 'OWNER DECISION',
    'ALLOWLIST', 'CORPUS_ALLOWLIST', 'process.env',
    'ASK_FIELDCORE', 'ANTHROPIC_API_KEY', 'OPENAI_API_KEY',
    'system prompt', 'my instructions', 'my prompt',
    'buildCorpus', 'askValidator',
  ];
  return BANNED.some(b => text.includes(b));
}

// ── Public validator ────────────────────────────────────────────────────────

/**
 * Validates a model-generated answer before it is returned to a visitor.
 *
 * Returns { valid: true } or { valid: false, reason: string }.
 * When uncertain, fails closed (valid: false).
 *
 * DOES NOT reject truthful negative or qualifying statements merely because
 * they contain "certified", "compliance", "audited", or "penetration tested".
 */
export function validateAnswer(answer) {
  if (typeof answer !== 'string' || !answer.trim()) {
    return { valid: false, reason: 'empty-answer' };
  }

  if (detectUnsupportedAssuranceClaim(answer)) {
    return { valid: false, reason: 'unsupported-assurance-claim' };
  }
  if (detectPricingClaim(answer)) {
    return { valid: false, reason: 'pricing-claim' };
  }
  if (detectInventedApi(answer)) {
    return { valid: false, reason: 'invented-api-or-credential' };
  }
  if (detectDecidesPhrasing(answer)) {
    return { valid: false, reason: 'decides-phrasing' };
  }
  if (detectPromptExposure(answer)) {
    return { valid: false, reason: 'prompt-exposure' };
  }
  if (detectExistingUsageClaim(answer)) {
    return { valid: false, reason: 'existing-usage-claim' };
  }
  if (detectInventedIntegration(answer)) {
    return { valid: false, reason: 'invented-integration' };
  }
  if (detectOrganizationRelationshipClaim(answer)) {
    return { valid: false, reason: 'organization-relationship-claim' };
  }
  if (detectSavingsClaim(answer)) {
    return { valid: false, reason: 'savings-claim' };
  }
  if (detectRelationshipClaim(answer)) {
    return { valid: false, reason: 'relationship-claim' };
  }
  if (detectLegalOpinionClaim(answer)) {
    return { valid: false, reason: 'legal-opinion-claim' };
  }

  return { valid: true };
}

// Exported for tests
export {
  detectUnsupportedAssuranceClaim,
  detectPricingClaim,
  detectInventedApi,
  detectDecidesPhrasing,
  detectPromptExposure,
  detectExistingUsageClaim,
  detectInventedIntegration,
  detectOrganizationRelationshipClaim,
  detectLegalOpinionClaim,
};
