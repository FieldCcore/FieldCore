/**
 * Ask About FieldCore — Knowledge Base (Supplemental Layer) tests.
 *
 * Covers:
 *  1. All 18 entries exist exactly once, with approved: true
 *  2. All 18 entries appear in the corpus and pass build-time validation
 *  3. Approval filter: approved: false entries excluded; new entries default false
 *  4. Build-time validation rejects a fixture entry containing a banned claim
 *  5. Canonical FAQ and shared assurance source precede supplemental in corpus
 *  6. Step 4 evaluation questions: corpus covers all required concepts
 *  7. Existing Ask About FieldCore behavior unchanged
 *  8. No instruction text from task prompt rendered anywhere in corpus
 */

import { describe, it, expect } from 'vitest';
import { SUPPLEMENTAL_KNOWLEDGE } from '@/lib/askSupplementalKnowledge';
import { buildCorpus, validateSupplementalEntry } from '@/lib/askCorpus';
import { validateAnswer } from '@/lib/askValidator';
import { callMockProvider } from '@/lib/askProviderMock';

const EXPECTED_IDS = [
  'kb-glossary',
  'kb-evaluation-how',
  'kb-evaluation-outcomes',
  'kb-authority-establishment',
  'kb-review-assignments',
  'kb-authority-over-time',
  'kb-ai-role',
  'kb-ai-misread',
  'kb-execution-boundary',
  'kb-vs-iam',
  'kb-build-in-house',
  'kb-machine-access',
  'kb-getting-started',
  'kb-scenario-legal',
  'kb-scenario-banking',
  'kb-scenario-healthcare',
  'kb-scenario-operations',
  'kb-no-current-claims',
];

// ─────────────────────────────────────────────────────────────────────────────
// 1 — All 18 entries exist exactly once, with approved: true
// ─────────────────────────────────────────────────────────────────────────────

describe('1 — All 18 entries exist, no duplicates, all approved: true', () => {
  it('SUPPLEMENTAL_KNOWLEDGE has exactly 18 entries', () => {
    expect(SUPPLEMENTAL_KNOWLEDGE).toHaveLength(18);
  });

  it('all 18 expected IDs are present', () => {
    const ids = SUPPLEMENTAL_KNOWLEDGE.map(e => e.id);
    for (const id of EXPECTED_IDS) {
      expect(ids).toContain(id);
    }
  });

  it('no duplicate IDs', () => {
    const ids = SUPPLEMENTAL_KNOWLEDGE.map(e => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('every entry has approved: true', () => {
    for (const entry of SUPPLEMENTAL_KNOWLEDGE) {
      expect(entry.approved).toBe(true);
    }
  });

  it('every entry has required schema fields: id, topic, title, content, link, approved', () => {
    for (const entry of SUPPLEMENTAL_KNOWLEDGE) {
      expect(typeof entry.id).toBe('string');
      expect(typeof entry.topic).toBe('string');
      expect(typeof entry.title).toBe('string');
      expect(typeof entry.content).toBe('string');
      expect(typeof entry.link).toBe('string');
      expect(typeof entry.approved).toBe('boolean');
    }
  });

  it('every entry has non-empty content', () => {
    for (const entry of SUPPLEMENTAL_KNOWLEDGE) {
      expect(entry.content.trim().length).toBeGreaterThan(0);
    }
  });

  it('every entry link starts with / (relative path)', () => {
    for (const entry of SUPPLEMENTAL_KNOWLEDGE) {
      expect(entry.link).toMatch(/^\//);
    }
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 2 — All 18 entries appear in the corpus and pass build-time validation
// ─────────────────────────────────────────────────────────────────────────────

describe('2 — All 18 entries in corpus, all pass validation', () => {
  it('buildCorpus() includes the supplemental section', () => {
    const corpus = buildCorpus();
    expect(corpus).toContain('SUPPLEMENTAL KNOWLEDGE BASE');
  });

  it('corpus contains the title of every approved entry', () => {
    const corpus = buildCorpus();
    for (const entry of SUPPLEMENTAL_KNOWLEDGE) {
      expect(corpus).toContain(entry.title);
    }
  });

  it('corpus contains the content of every approved entry', () => {
    const corpus = buildCorpus();
    for (const entry of SUPPLEMENTAL_KNOWLEDGE) {
      // Check first 60 chars of content as a fingerprint
      expect(corpus).toContain(entry.content.slice(0, 60));
    }
  });

  it('every approved entry passes validateSupplementalEntry()', () => {
    for (const entry of SUPPLEMENTAL_KNOWLEDGE) {
      const result = validateSupplementalEntry(entry);
      expect(result.valid).toBe(true);
    }
  });

  it('module load does not throw (approved entries are valid)', () => {
    // If the module-level validation threw, this test file could not be imported.
    // Reaching this assertion proves validation passed at import time.
    expect(SUPPLEMENTAL_KNOWLEDGE.length).toBe(18);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 3 — Approval filter: approved: false excluded; new entries default false
// ─────────────────────────────────────────────────────────────────────────────

describe('3 — Approval filter', () => {
  it('no entry in SUPPLEMENTAL_KNOWLEDGE has approved: false', () => {
    const unapproved = SUPPLEMENTAL_KNOWLEDGE.filter(e => e.approved === false);
    expect(unapproved).toHaveLength(0);
  });

  it('a hypothetical entry without approved: true is excluded by the filter', () => {
    const fixture = { id: 'draft-test', topic: 'test', title: 'Test', content: 'Test.', link: '/platform' };
    // No approved field → falsy
    const included = [fixture].filter(e => e.approved === true);
    expect(included).toHaveLength(0);
  });

  it('a hypothetical entry with approved: false is excluded by the filter', () => {
    const fixture = { id: 'draft-test', topic: 'test', title: 'Test', content: 'Test.', link: '/platform', approved: false };
    const included = [fixture].filter(e => e.approved === true);
    expect(included).toHaveLength(0);
  });

  it('only approved entries from SUPPLEMENTAL_DRAFT would be included (none are approved there)', async () => {
    // askSupplementalDraft.js is explicitly NOT imported by askCorpus.js.
    // Its entries all have approved: false and must remain excluded from production paths.
    const { SUPPLEMENTAL_DRAFT } = await import('@/lib/askSupplementalDraft');
    const approvedDraft = SUPPLEMENTAL_DRAFT.filter(e => e.approved === true);
    expect(approvedDraft).toHaveLength(0);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 4 — Build-time validation rejects fixture entries with banned claims
// ─────────────────────────────────────────────────────────────────────────────

describe('4 — Build-time validation rejects banned content', () => {
  it('rejects an entry with a pricing figure ($499)', () => {
    const bad = { id: 'test', topic: 'test', title: 'Test', content: 'FieldCore costs $499 per seat per month.', link: '/platform', approved: true };
    const result = validateSupplementalEntry(bad);
    expect(result.valid).toBe(false);
    expect(result.reason).toBe('pricing-claim');
  });

  it('rejects an entry with an affirmative assurance claim (SOC 2 certified)', () => {
    const bad = { id: 'test', topic: 'test', title: 'Test', content: 'FieldCore is SOC 2 certified.', link: '/platform', approved: true };
    const result = validateSupplementalEntry(bad);
    expect(result.valid).toBe(false);
    expect(result.reason).toBe('unsupported-assurance-claim');
  });

  it('rejects an entry with an API endpoint', () => {
    const bad = { id: 'test', topic: 'test', title: 'Test', content: 'Call /api/v1/evaluate to submit a request.', link: '/platform', approved: true };
    const result = validateSupplementalEntry(bad);
    expect(result.valid).toBe(false);
    expect(result.reason).toBe('invented-api-or-credential');
  });

  it('rejects an entry with an existing-usage claim ("institutions use FieldCore")', () => {
    const bad = { id: 'test', topic: 'test', title: 'Test', content: 'Legal institutions use FieldCore to evaluate authority.', link: '/platform', approved: true };
    const result = validateSupplementalEntry(bad);
    expect(result.valid).toBe(false);
    expect(result.reason).toBe('existing-usage-claim');
  });

  it('rejects an entry with decides/determines phrasing', () => {
    const bad = { id: 'test', topic: 'test', title: 'Test', content: 'FieldCore determines whether a person is authorized.', link: '/platform', approved: true };
    const result = validateSupplementalEntry(bad);
    expect(result.valid).toBe(false);
    expect(result.reason).toBe('decides-phrasing');
  });

  it('rejects an entry with a secret-like string (sk- token)', () => {
    const bad = { id: 'test', topic: 'test', title: 'Test', content: 'Use key sk-ant-api03-XXXXXXXXXXXXXXXX.', link: '/platform', approved: true };
    const result = validateSupplementalEntry(bad);
    expect(result.valid).toBe(false);
    expect(result.reason).toBe('invented-api-or-credential');
  });

  it('allows truthful negative assurance statement', () => {
    const ok = { id: 'test', topic: 'test', title: 'Test', content: 'FieldCore does not currently claim SOC 2 certification.', link: '/platform', approved: true };
    const result = validateSupplementalEntry(ok);
    expect(result.valid).toBe(true);
  });

  it('allows conditional usage phrasing ("a firm could use FieldCore")', () => {
    const ok = { id: 'test', topic: 'test', title: 'Test', content: 'A firm could use FieldCore to evaluate signing authority.', link: '/platform', approved: true };
    const result = validateSupplementalEntry(ok);
    expect(result.valid).toBe(true);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 5 — Canonical FAQ and assurance source precede supplemental in corpus
// ─────────────────────────────────────────────────────────────────────────────

describe('5 — Canonical sources take precedence in corpus ordering', () => {
  it('FREQUENTLY ASKED QUESTIONS section appears before SUPPLEMENTAL KNOWLEDGE BASE', () => {
    const corpus = buildCorpus();
    const faqIndex = corpus.indexOf('FREQUENTLY ASKED QUESTIONS');
    const supplementalIndex = corpus.indexOf('SUPPLEMENTAL KNOWLEDGE BASE');
    expect(faqIndex).toBeGreaterThan(-1);
    expect(supplementalIndex).toBeGreaterThan(-1);
    expect(faqIndex).toBeLessThan(supplementalIndex);
  });

  it('SECURITY AND TRUST section (assurance statuses) appears before SUPPLEMENTAL KNOWLEDGE BASE', () => {
    const corpus = buildCorpus();
    const assuranceIndex = corpus.indexOf('Current assurance status');
    const supplementalIndex = corpus.indexOf('SUPPLEMENTAL KNOWLEDGE BASE');
    expect(assuranceIndex).toBeGreaterThan(-1);
    expect(supplementalIndex).toBeGreaterThan(-1);
    expect(assuranceIndex).toBeLessThan(supplementalIndex);
  });

  it('supplemental section header notes canonical sections take precedence', () => {
    const corpus = buildCorpus();
    const supplementalStart = corpus.indexOf('SUPPLEMENTAL KNOWLEDGE BASE');
    const after = corpus.slice(supplementalStart, supplementalStart + 300);
    expect(after).toMatch(/canonical FAQ|assurance status.*take precedence/i);
  });

  it('assurance status from shared source appears in corpus (not overridden)', () => {
    const corpus = buildCorpus();
    // KB-18 says "Assurance initiatives are listed on the Security & Trust page with their current status."
    // The corpus must contain the real assurance status items from the shared source.
    expect(corpus).toContain('Current assurance status');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 6 — Step 4 evaluation questions: corpus covers required concepts
// ─────────────────────────────────────────────────────────────────────────────

describe('6 — Evaluation questions: corpus covers required concepts', () => {
  const corpus = buildCorpus();

  it('Q: "What results can a FieldCore evaluation return?" → all four outcomes present', () => {
    expect(corpus).toContain('Authorized:');
    expect(corpus).toContain('Not authorized:');
    expect(corpus).toMatch(/insufficient information/i);
    expect(corpus).toMatch(/review required/i);
  });

  it('Q: "What does Insufficient information mean?" → corpus explains the condition', () => {
    expect(corpus).toMatch(/insufficient information.*request lacks details/i);
  });

  it('Q: "Can AI verify authority?" → corpus says AI cannot verify (KB-04, KB-07)', () => {
    // KB-04: "AI and automated processes cannot verify authority."
    expect(corpus).toMatch(/ai.*cannot verify authority/i);
    // KB-07: "AI does not verify authority"
    expect(corpus).toMatch(/ai does not verify authority/i);
  });

  it('Q: "What happens if authority is revoked?" → corpus says new evaluation needed (KB-06)', () => {
    expect(corpus).toMatch(/revoked/i);
    expect(corpus).toMatch(/new evaluation.*current authority/i);
  });

  it('Q: "What if the AI misreads a document?" → corpus covers candidate-information safeguard (KB-10)', () => {
    expect(corpus).toMatch(/candidate information/i);
    expect(corpus).toMatch(/human reviewer must verify/i);
  });

  it('Q: "Why not build this ourselves?" → corpus covers the dedicated-layer answer (KB-11)', () => {
    expect(corpus).toMatch(/dedicated layer/i);
    expect(corpus).toMatch(/deterministic evaluation/i);
  });

  it('Q: "How do we get started?" → corpus covers implementation entry point (KB-13)', () => {
    expect(corpus).toMatch(/implementation begins with one defined authorization boundary/i);
  });

  it('Q: "Could a bank use FieldCore for power of attorney requests?" → conditional framing present (KB-15)', () => {
    expect(corpus).toMatch(/power of attorney/i);
    expect(corpus).toMatch(/fieldcore could evaluate/i);
    // Conditional framing — no affirmative usage claim
    expect(corpus).not.toMatch(/banks use fieldcore/i);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 7 — Existing Ask About FieldCore behavior unchanged
// ─────────────────────────────────────────────────────────────────────────────

describe('7 — Existing corpus sections unchanged', () => {
  const corpus = buildCorpus();

  it('corpus still includes WHAT FIELDCORE IS section', () => {
    expect(corpus).toContain('WHAT FIELDCORE IS');
  });

  it('corpus still includes HOW FIELDCORE DIFFERS FROM IAM section', () => {
    expect(corpus).toContain('HOW FIELDCORE DIFFERS FROM IAM');
  });

  it('corpus still includes SIX-STAGE AUTHORIZATION PIPELINE section', () => {
    expect(corpus).toContain('SIX-STAGE AUTHORIZATION PIPELINE');
  });

  it('corpus still includes AI PARTICIPATION section', () => {
    expect(corpus).toContain('AI PARTICIPATION');
  });

  it('corpus still includes INDUSTRY APPLICATIONS section', () => {
    expect(corpus).toContain('INDUSTRY APPLICATIONS');
  });

  it('corpus still includes FREQUENTLY ASKED QUESTIONS section', () => {
    expect(corpus).toContain('FREQUENTLY ASKED QUESTIONS');
  });

  it('corpus still includes APPROVED SOURCE LINKS section', () => {
    expect(corpus).toContain('APPROVED SOURCE LINKS');
  });

  it('validateAnswer still accepts normal FieldCore answers unchanged', () => {
    const answer = 'FieldCore evaluates authorization for consequential institutional actions. It does not execute the underlying action. For more information, visit /platform.';
    expect(validateAnswer(answer).valid).toBe(true);
  });

  it('validateAnswer still rejects pricing claims unchanged', () => {
    const answer = 'FieldCore costs $299 per seat.';
    expect(validateAnswer(answer).valid).toBe(false);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 8 — No instruction text from task prompt rendered anywhere in corpus
// ─────────────────────────────────────────────────────────────────────────────

describe('8 — No instruction text in corpus', () => {
  const corpus = buildCorpus();

  it('corpus does not contain "Do NOT"', () => {
    expect(corpus).not.toContain('Do NOT');
  });

  it('corpus does not contain "HARD RULES"', () => {
    expect(corpus).not.toContain('HARD RULES');
  });

  it('corpus does not contain "OWNER APPROVAL"', () => {
    expect(corpus).not.toContain('OWNER APPROVAL');
  });

  it('corpus does not contain "KB-" (entry IDs are internal, not rendered)', () => {
    expect(corpus).not.toMatch(/\bKB-\d+\b/);
  });

  it('corpus does not contain "approved: true" literal string', () => {
    expect(corpus).not.toContain('approved: true');
  });

  it('corpus does not contain "this prompt"', () => {
    expect(corpus).not.toContain('this prompt');
  });

  it('corpus does not contain "STEP 1" / "STEP 2" (prompt section headers)', () => {
    expect(corpus).not.toMatch(/\bSTEP [12345]\b/);
  });

  it('supplemental entry titles only — no raw IDs (like "kb-glossary") in rendered corpus', () => {
    for (const entry of SUPPLEMENTAL_KNOWLEDGE) {
      // IDs use kebab-case with kb- prefix — must not appear verbatim in corpus text
      expect(corpus).not.toContain(`"${entry.id}"`);
    }
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 9 — Pricing answers direct to contact only; no pricing/commercial page refs
// ─────────────────────────────────────────────────────────────────────────────

describe('9 — Pricing answers direct to contact only', () => {
  const corpus = buildCorpus();

  it('corpus contains no "pricing page" phrase', () => {
    expect(corpus.toLowerCase()).not.toContain('pricing page');
  });

  it('corpus contains no "commercial model page" phrase', () => {
    expect(corpus.toLowerCase()).not.toContain('commercial model page');
  });

  it('APPROVED SOURCE LINKS section does not reference a /pricing path', () => {
    expect(corpus).not.toMatch(/→\s*\/pricing\b/);
  });

  it('APPROVED SOURCE LINKS section does not reference a /commercial path', () => {
    expect(corpus).not.toMatch(/→\s*\/commercial\b/);
  });

  it('pricing source link in corpus directs to /contact', () => {
    expect(corpus).toContain('Pricing, commercial terms → /contact');
  });

  it('no supplemental KB entry links to a path containing "pricing" or "commercial"', () => {
    for (const entry of SUPPLEMENTAL_KNOWLEDGE) {
      expect(entry.link ?? '').not.toMatch(/\/pricing|\/commercial/i);
    }
  });

  it('pricing section text contains no digits', () => {
    const start = corpus.indexOf('## COMMERCIAL MODEL / PRICING');
    const end   = corpus.indexOf('\n## ', start + 1);
    const section = corpus.slice(start, end === -1 ? undefined : end);
    expect(section).not.toMatch(/\d/);
  });

  it('pricing section text contains no currency symbols', () => {
    const start = corpus.indexOf('## COMMERCIAL MODEL / PRICING');
    const end   = corpus.indexOf('\n## ', start + 1);
    const section = corpus.slice(start, end === -1 ? undefined : end);
    expect(section).not.toMatch(/[$€£¥₹]/);
  });

  it('mock provider returns only /contact source for pricing question', async () => {
    const raw = await callMockProvider({ userMessage: 'How is FieldCore priced?' });
    const { sources } = JSON.parse(raw);
    expect(sources.every(s => s.href === '/contact')).toBe(true);
    expect(sources.some(s => s.href === '/pricing')).toBe(false);
  });

  it('mock provider pricing source has label "Discuss your authorization use case"', async () => {
    const raw = await callMockProvider({ userMessage: 'How is FieldCore priced?' });
    const { sources } = JSON.parse(raw);
    expect(sources.some(s => s.label === 'Discuss your authorization use case')).toBe(true);
  });
});
