// Ask About FieldCore — multi-passage retrieval and industry context detection.
//
// Provides:
//   detectIndustrySignal(text)   → matched signal or null
//   retrievePassages(text, topK) → top-k corpus passages
//   selectSources(signal, passages, topN) → ranked source links
//
// Used by the development mock for deterministic composition and by route.js
// for context-aware system-prompt assembly. All passages derive from the
// allowlisted public corpus only.

// ── Industry signals ────────────────────────────────────────────────────────
//
// Terms are checked as substrings of the lowercased question.
// First match wins. Keep this list small and maintainable.

export const INDUSTRY_SIGNALS = [
  {
    // Banking is checked before legal so that "power of attorney" (a banking term)
    // takes priority over the broader "attorney" legal term.
    industry: 'banking',
    terms: [
      'bank', 'banking', 'wealth management', 'wealth firm', 'brokerage',
      'wire transfer', 'power of attorney', ' poa', 'trust account',
      'trust administration', 'trust instrument', 'estate', 'inheritance',
      'financial institution', 'account authority',
    ],
    page: { label: 'Banking & Wealth', href: '/solutions/banking-wealth' },
  },
  {
    industry: 'legal',
    terms: [
      'law firm', 'law school', 'law office', 'attorney', 'lawyer', 'counsel',
      'law ', ' law', 'litigation', 'corporate resolution', 'signing authority',
      'procurement authorization', 'legal department', 'general counsel',
    ],
    page: { label: 'Legal & Corporate', href: '/solutions/legal-corporate' },
  },
  {
    industry: 'healthcare',
    terms: [
      'hospital', 'clinic', 'healthcare', 'health care', 'medical', 'patient',
      'clinical', 'physician', 'doctor', 'care directive', 'guardianship',
      'healthcare proxy', 'health proxy', 'nursing', 'surgery',
    ],
    page: { label: 'Healthcare', href: '/solutions/healthcare' },
  },
  {
    industry: 'operations',
    terms: [
      'critical operations', 'operational', 'irreversible', 'high-consequence',
      'high consequence', 'cannot be undone', 'multi-authority',
    ],
    page: { label: 'Critical Operations', href: '/solutions/critical-operations' },
  },
];

// ── Corpus passages ──────────────────────────────────────────────────────────
//
// Text drawn from the allowlisted public corpus. Used by the mock for
// deterministic answer composition and by the system prompt builder.

export const CORPUS_PASSAGES = [
  {
    id: 'core-what',
    topic: 'what-fieldcore-is',
    text: 'FieldCore is authorization infrastructure for consequential institutional actions. It evaluates whether a specific actor is authorized to perform a specific action against a specific resource under the authority, policy, conditions, and request context that govern the decision. FieldCore evaluates authorization. It does not execute the underlying action.',
    sources: [{ label: 'Platform', href: '/platform' }],
  },
  {
    id: 'core-boundary',
    topic: 'execution-boundary',
    text: "FieldCore ends at the authorization decision. The institution's existing system remains responsible for executing the underlying action. Identity remains where identity lives; systems of record remain where institutional data lives; execution remains in the systems that already perform the underlying action. FieldCore is not workflow software, an IAM replacement, a signature platform, a legal-opinion engine, or a chatbot platform.",
    sources: [{ label: 'Platform', href: '/platform' }, { label: 'Implementation', href: '/implementation' }],
  },
  {
    id: 'core-review-required',
    topic: 'evaluation',
    text: '"Review required" is a valid authorization result indicating that human review is needed before the action proceeds. The evaluation pipeline: Intake, Extract (AI-assisted reading), Verify (human), Canonicalize, Evaluate (deterministic), Prove (decision record).',
    sources: [{ label: 'Platform', href: '/platform' }],
  },
  {
    id: 'implementation',
    topic: 'implementation',
    text: 'Implementation begins with one authorization boundary: a specific actor, action, resource, authority, policy, and institutional responsibility governing a specific consequential decision. Enterprise implementation sits around existing systems.',
    sources: [{ label: 'Implementation', href: '/implementation' }],
  },
  {
    id: 'legal',
    industry: 'legal',
    topic: 'legal',
    text: 'Legal & Corporate: Authorization for corporate resolutions, signing authority, procurement authorization, organizational policy evaluation, and multi-party approval workflows. Corporate and legal institutions face authorization decisions when consequential actions require resolution against organizational authority. A corporate resolution may grant signing authority. An enterprise procurement policy may define approval thresholds. FieldCore is not a legal-opinion engine.',
    sources: [{ label: 'Legal & Corporate', href: '/solutions/legal-corporate' }],
  },
  {
    id: 'banking',
    industry: 'banking',
    topic: 'banking',
    text: 'Banking & Wealth: Authorization for powers of attorney, trust administration, wire transfer authorization, account authority changes, and estate and inheritance actions. Banking and wealth management institutions face authorization decisions when financial actions are requested by a person claiming authority — through a power of attorney, trust instrument, or institutional directive — over an account or resource. A power of attorney may authorize a wire transfer. A trust instrument may govern account access.',
    sources: [{ label: 'Banking & Wealth', href: '/solutions/banking-wealth' }],
  },
  {
    id: 'healthcare',
    industry: 'healthcare',
    topic: 'healthcare',
    text: 'Healthcare: Authorization for healthcare proxies, guardianship authority, care directives, clinical access authorization, and consent instrument evaluation. Healthcare institutions face authorization decisions when consequential clinical actions are requested on behalf of a patient. A healthcare proxy may authorize medical decisions. A guardianship order may govern access on behalf of a patient.',
    sources: [{ label: 'Healthcare', href: '/solutions/healthcare' }],
  },
  {
    id: 'operations',
    industry: 'operations',
    topic: 'operations',
    text: 'Critical Operations: Authorization for high-consequence operational actions, multi-authority approval chains, institutional policy enforcement, and audit-ready authorization records. Some operational contexts require authorization infrastructure because the consequences of an incorrect decision cannot be undone. FieldCore provides evidence intake, human-verified authority records, deterministic evaluation, and a complete decision record.',
    sources: [{ label: 'Critical Operations', href: '/solutions/critical-operations' }],
  },
];

// ── Shared query normalization ───────────────────────────────────────────────
//
// Converts Unicode typographic quotes and apostrophes to ASCII equivalents,
// lowercases, and strips remaining punctuation. Shared by retrieval, defined-term
// extraction, and the intent router (imported there) so all stages normalize
// identically.

export function normalizeQuery(text) {
  return text
    .normalize('NFKC')
    .replace(/[\u2018\u2019\u02BC]/g, "'")   // curly/modifier single quotes → ASCII
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"') // curly double quotes → ASCII
    .toLowerCase()
    .replace(/'/g, '')                            // remove apostrophes
    .replace(/[^a-z0-9\s]/g, ' ')               // strip remaining punctuation
    .replace(/\s+/g, ' ')
    .trim();
}

// ── Execution-intent vocabulary ─────────────────────────────────────────────
//
// Words that indicate a question about what the institution's system does AFTER
// FieldCore evaluates — e.g. "blocked the wire automatically". These terms do
// not appear in corpus passage text but signal that the execution-boundary
// passage should be surfaced. Keep alongside the defined-term list.

export const EXECUTION_INTENT_TERMS = [
  'block', 'blocked', 'stop', 'stopped', 'freeze', 'prevent',
  'reject', 'rejected', 'decline', 'deny', 'halt',
  'automatically', 'auto', 'override', 'enforce', 'enforced',
];

export function detectExecutionIntent(text) {
  const normalized = normalizeQuery(text);
  return EXECUTION_INTENT_TERMS.some(term => {
    try { return new RegExp(`\\b${term}\\b`).test(normalized); } catch { return false; }
  });
}

// ── Helpers ─────────────────────────────────────────────────────────────────

const RETRIEVAL_STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has',
  'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may',
  'might', 'shall', 'can', 'to', 'of', 'in', 'on', 'at', 'for', 'with', 'by',
  'from', 'up', 'about', 'into', 'that', 'this', 'it', 'its', 'and', 'or',
  'but', 'not', 'no', 'so', 'if', 'how', 'what', 'when', 'where', 'who',
  'which', 'my', 'your', 'our', 'their', 'any', 'all', 'more', 'than', 'just',
  'also', 'between', 'you', 'use', 'used', 'using', 'work', 'help', 'own',
  'i', 'me', 'we', 'like', 'want', 'need',
  'mean', 'means', 'meaning',
]);

function extractRetrievalKeywords(text) {
  return normalizeQuery(text).split(/\s+/).filter(w => w.length > 3 && !RETRIEVAL_STOP_WORDS.has(w));
}

// Extracts quoted phrases (double and single, ASCII and smart quotes) for defined-term boost.
function extractDefinedTerms(text) {
  const normalized = text
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/[\u2018\u2019\u02BC]/g, "'")
    .toLowerCase();
  const terms = [];
  const dq = /"([^"]+)"/g;
  let m;
  while ((m = dq.exec(normalized)) !== null) {
    if (m[1].trim()) terms.push(m[1].trim());
  }
  // Single-quoted phrases: require >=3 chars inside; negative lookbehind/ahead avoids possessives
  const sq = /(?<![a-z])'([^']{3,})'(?![a-z])/g;
  while ((m = sq.exec(normalized)) !== null) {
    if (m[1].trim()) terms.push(m[1].trim());
  }
  return terms;
}

function wordBoundaryMatch(haystack, keyword) {
  try {
    return new RegExp(`\\b${keyword}\\b`).test(haystack);
  } catch {
    return false;
  }
}

function scorePassage(passage, keywords, definedTerms = [], executionIntent = false) {
  const haystack = passage.text.toLowerCase();
  let score = keywords.filter(kw => wordBoundaryMatch(haystack, kw)).length;
  // Defined-term boost: +5 per quoted phrase found verbatim in the passage
  for (const term of definedTerms) {
    if (haystack.includes(term)) score += 5;
  }
  // Execution-intent boost: surface execution-boundary and evaluation-outcomes
  // passages when visitor asks about blocking/stopping/auto-rejection
  if (executionIntent && (passage.topic === 'execution-boundary' || passage.topic === 'evaluation')) score += 5;
  return score;
}

// ── Public API ───────────────────────────────────────────────────────────────

/**
 * Returns the first matching industry signal for the given text, or null.
 */
export function detectIndustrySignal(text) {
  const lower = text.toLowerCase();
  return INDUSTRY_SIGNALS.find(sig => sig.terms.some(t => lower.includes(t))) ?? null;
}

/**
 * Returns the top-k most relevant corpus passages for the given question.
 * Industry passages are boosted: they are always included when a signal matches.
 */
export function retrievePassages(question, topK = 4) {
  const signal = detectIndustrySignal(question);
  const keywords = extractRetrievalKeywords(question);
  const definedTerms = extractDefinedTerms(question);
  const executionIntent = detectExecutionIntent(question);

  const scored = CORPUS_PASSAGES.map(p => ({
    passage: p,
    score: scorePassage(p, keywords, definedTerms, executionIntent) + (signal && p.industry === signal.industry ? 20 : 0),
  })).sort((a, b) => b.score - a.score);

  return scored
    .filter(s => s.score > 0 || (signal && s.passage.industry === signal.industry))
    .slice(0, topK)
    .map(s => s.passage);
}

/**
 * Returns the single best-scoring corpus passage and its score, or null if none score > 0.
 * Used by the mock provider to compare against FAQ scoring with a defined-term boost.
 */
export function retrieveTop(question) {
  const signal = detectIndustrySignal(question);
  const keywords = extractRetrievalKeywords(question);
  const definedTerms = extractDefinedTerms(question);
  const executionIntent = detectExecutionIntent(question);

  let best = null;
  let bestScore = 0;
  for (const p of CORPUS_PASSAGES) {
    const score = scorePassage(p, keywords, definedTerms, executionIntent) +
      (signal && p.industry === signal.industry ? 20 : 0);
    if (score > bestScore) { bestScore = score; best = p; }
  }
  return best && bestScore > 0 ? { passage: best, score: bestScore } : null;
}

/**
 * Selects source links for the response.
 * Industry page is listed first (most specific); then a general page if topN > 1.
 */
export function selectSources(signal, passageSources = [], topN = 2) {
  const seen = new Set();
  const sources = [];

  if (signal) {
    sources.push(signal.page);
    seen.add(signal.page.href);
  }

  for (const s of passageSources) {
    if (!seen.has(s.href) && sources.length < topN) {
      sources.push(s);
      seen.add(s.href);
    }
  }

  return sources.slice(0, topN);
}
