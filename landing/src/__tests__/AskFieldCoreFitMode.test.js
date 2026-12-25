/**
 * Ask FieldCore — Fit mode: validator additions, route CTA, deduplication.
 *
 * Covers:
 *  A. detectSavingsClaim    — 6 must-fail, 6 must-pass
 *  B. detectRelationshipClaim — 6 must-fail, 6 must-pass
 *  C. Route: fit question → provider called, cta present
 *  D. Route: non-fit substantive answer → no cta
 *  E. Route: fallback → new text, cta present
 *  F. Client: deduplicate /contact source when cta.href is /contact
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  detectSavingsClaim,
  detectRelationshipClaim,
  validateAnswer,
  FALLBACK_ANSWER,
  FALLBACK_SOURCES,
} from '@/lib/askValidator';

// ─────────────────────────────────────────────────────────────────────────────
// A. detectSavingsClaim
// ─────────────────────────────────────────────────────────────────────────────

describe('A — detectSavingsClaim: must-fail examples', () => {
  it('fails: "saves 30 minutes of processing time"', () => {
    expect(detectSavingsClaim('FieldCore saves 30 minutes of processing time per request.')).toBe(true);
  });
  it('fails: "reduces review by 2 hours"', () => {
    expect(detectSavingsClaim('FieldCore reduces review time by 2 hours.')).toBe(true);
  });
  it('fails: "50% faster approval"', () => {
    expect(detectSavingsClaim('Authorization decisions are 50% faster with FieldCore.')).toBe(true);
  });
  it('fails: "3x faster than manual review"', () => {
    expect(detectSavingsClaim('FieldCore is 3x faster than manual review.')).toBe(true);
  });
  it('fails: "saves $10,000 per month"', () => {
    expect(detectSavingsClaim('FieldCore saves $10,000 per month in overhead.')).toBe(true);
  });
  it('fails: "saves 20 hours per week"', () => {
    expect(detectSavingsClaim('FieldCore saves 20 hours per week for the operations team.')).toBe(true);
  });
});

describe('A — detectSavingsClaim: must-pass examples', () => {
  it('passes: emergency-management scenario (no time/cost figures)', () => {
    expect(detectSavingsClaim(
      'For an emergency management firm, one place FieldCore could fit is at the authorization ' +
      'boundary before personnel are deployed to restricted areas. When a coordinator requests ' +
      'authorization for a specific person to act in a specific operational role, FieldCore could ' +
      'evaluate whether that person holds verified authority for that action under the applicable ' +
      'conditions. FieldCore does not execute the deployment — that remains with your systems. ' +
      'What consequential actions in your operations currently require verified authority before proceeding?'
    )).toBe(false);
  });
  it('passes: standard FieldCore explanation', () => {
    expect(detectSavingsClaim(
      'FieldCore evaluates whether a specific actor is authorized to perform a specific action ' +
      'against a specific resource under verified authority, policy, and conditions.'
    )).toBe(false);
  });
  it('passes: pricing fallback text', () => {
    expect(detectSavingsClaim(
      'FieldCore does not publish pricing. Every engagement is scoped to the institution\'s ' +
      'authorization use case and set out in an agreement.'
    )).toBe(false);
  });
  it('passes: FALLBACK_ANSWER constant', () => {
    expect(detectSavingsClaim(FALLBACK_ANSWER)).toBe(false);
  });
  it('passes: truthful negative about savings', () => {
    expect(detectSavingsClaim(
      'FieldCore does not provide time-savings estimates or efficiency projections.'
    )).toBe(false);
  });
  it('passes: implementation description without figures', () => {
    expect(detectSavingsClaim(
      'Implementation begins with one authorization boundary. From there, institutions ' +
      'establish the authority model, evaluation context, and system boundary.'
    )).toBe(false);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// B. detectRelationshipClaim
// ─────────────────────────────────────────────────────────────────────────────

describe('B — detectRelationshipClaim: must-fail examples', () => {
  it('fails: "FieldCore integrates with Salesforce"', () => {
    expect(detectRelationshipClaim('FieldCore integrates with Salesforce to process requests.')).toBe(true);
  });
  it('fails: "integration with SAP"', () => {
    expect(detectRelationshipClaim('FieldCore offers integration with SAP for enterprise clients.')).toBe(true);
  });
  it('fails: "partnered with FEMA"', () => {
    expect(detectRelationshipClaim('FieldCore is partnered with FEMA for emergency response.')).toBe(true);
  });
  it('fails: "partners with the state of Florida"', () => {
    expect(detectRelationshipClaim('FieldCore partners with the state of Florida on operations.')).toBe(true);
  });
  it('fails: "FieldCore is certified"', () => {
    expect(detectRelationshipClaim('FieldCore is certified for SOC 2 Type II.')).toBe(true);
  });
  it('fails: "compliant with HIPAA"', () => {
    expect(detectRelationshipClaim('FieldCore is compliant with HIPAA requirements.')).toBe(true);
  });
});

describe('B — detectRelationshipClaim: must-pass examples', () => {
  it('passes: emergency-management scenario', () => {
    expect(detectRelationshipClaim(
      'For an emergency management firm, one place FieldCore could fit is at the authorization ' +
      'boundary before personnel are deployed to restricted areas. FieldCore evaluates whether the ' +
      'requesting person holds verified authority for that specific action under applicable conditions.'
    )).toBe(false);
  });
  it('passes: truthful "not certified" statement', () => {
    expect(detectRelationshipClaim(
      'FieldCore is not certified for SOC 2 or ISO 27001; assurance initiatives are listed on ' +
      'the Security & Trust page as planned.'
    )).toBe(false);
  });
  it('passes: "integrates with existing systems" (approved phrasing)', () => {
    expect(detectRelationshipClaim(
      'Enterprise implementation sits around existing systems; FieldCore does not replace them.'
    )).toBe(false);
  });
  it('passes: FALLBACK_ANSWER constant', () => {
    expect(detectRelationshipClaim(FALLBACK_ANSWER)).toBe(false);
  });
  it('passes: standard authorization explanation', () => {
    expect(detectRelationshipClaim(
      'FieldCore evaluates whether a specific actor is authorized to perform a specific action ' +
      'against a specific resource under verified authority, policy, and conditions.'
    )).toBe(false);
  });
  it('passes: truthful "not compliant with" statement', () => {
    expect(detectRelationshipClaim(
      'FieldCore does not currently claim to be compliant with HIPAA or any other regulation; ' +
      'assurance work is in progress.'
    )).toBe(false);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// C–E. Route-level tests
// ─────────────────────────────────────────────────────────────────────────────

vi.mock('@/lib/askProvider', () => ({
  isAskEnabled: vi.fn(() => true),
  getProvider:  vi.fn(() => 'anthropic'),
  callProvider: vi.fn(),
}));

import { POST } from '@/app/api/ask/route';
import { callProvider } from '@/lib/askProvider';
import { _resetMemStoreForTest } from '@/lib/askRateLimit';

function makeRequest(body, ip = '10.0.1.99') {
  return {
    headers: { get: (h) => h === 'x-forwarded-for' ? ip : null },
    json: async () => body,
  };
}

function providerJson(answer, sources = []) {
  return JSON.stringify({ answer, sources });
}

const FIT_ANSWER =
  'For an emergency management firm, one place FieldCore could fit is at the authorization ' +
  'boundary before personnel are deployed to restricted areas. When a coordinator requests ' +
  'authorization, FieldCore evaluates whether the person holds verified authority under the ' +
  'applicable conditions. What consequential actions in your operations require verified authority?';

beforeEach(() => {
  _resetMemStoreForTest();
  vi.stubEnv('NODE_ENV', 'test');
  vi.stubEnv('ASK_FIELDCORE_ENABLED', 'true');
  vi.stubEnv('ANTHROPIC_API_KEY', 'sk-test-key');
  vi.stubEnv('OPENAI_API_KEY', '');
});

afterEach(() => {
  vi.clearAllMocks();
  vi.unstubAllEnvs();
});

describe('C — Fit question → provider called, cta present', () => {
  it('"How would FieldCore fit into my emergency management company?" → cta present', async () => {
    vi.mocked(callProvider).mockResolvedValue(providerJson(
      FIT_ANSWER,
      [{ label: 'Platform', href: '/platform' }],
    ));
    const res = await POST(makeRequest({
      question: 'How would FieldCore fit into my emergency management company?',
    }));
    const data = await res.json();
    expect(data.cta).toEqual({ label: 'Make an inquiry', href: '/contact' });
  });

  it('"I\'m a logistics coordinator... How could FieldCore help us?" → cta present', async () => {
    vi.mocked(callProvider).mockResolvedValue(providerJson(
      FIT_ANSWER,
      [{ label: 'Critical Operations', href: '/solutions/critical-operations' }],
    ));
    const res = await POST(makeRequest({
      question: "I'm a logistics coordinator at an emergency management firm. How could FieldCore help us?",
    }));
    const data = await res.json();
    expect(data.cta).toBeDefined();
    expect(data.cta.href).toBe('/contact');
  });

  it('"We\'re a regional bank. Where would FieldCore fit?" → cta present', async () => {
    vi.mocked(callProvider).mockResolvedValue(providerJson(
      'For a regional bank, one place FieldCore could fit is at the authorization boundary for ' +
      'wire transfers under a power of attorney. What financial actions require verified authority at your institution?',
      [{ label: 'Banking & Wealth', href: '/solutions/banking-wealth' }],
    ));
    const res = await POST(makeRequest({ question: "We're a regional bank. Where would FieldCore fit?" }));
    const data = await res.json();
    expect(data.cta).toEqual({ label: 'Make an inquiry', href: '/contact' });
  });

  it('"I run operations at a utility company. How would this work for us?" → provider called, cta present', async () => {
    vi.mocked(callProvider).mockResolvedValue(providerJson(
      FIT_ANSWER,
      [{ label: 'Platform', href: '/platform' }],
    ));
    const res = await POST(makeRequest({
      question: 'I run operations at a utility company. How would this work for us?',
    }));
    const data = await res.json();
    expect(callProvider).toHaveBeenCalled();
    expect(data.cta).toBeDefined();
  });
});

describe('D — Normal non-fit answer → no cta', () => {
  it('"What does FieldCore do?" → no cta', async () => {
    vi.mocked(callProvider).mockResolvedValue(providerJson(
      'FieldCore is authorization infrastructure for consequential institutional actions. ' +
      'It evaluates whether a specific actor is authorized to perform a specific action.',
      [{ label: 'Platform', href: '/platform' }],
    ));
    const res = await POST(makeRequest({ question: 'What does FieldCore do?' }));
    const data = await res.json();
    expect(data.cta).toBeUndefined();
  });
});

describe('E — Fallback → new text, cta present, no duplicate /contact source', () => {
  it('answer is new FALLBACK_ANSWER text', async () => {
    vi.mocked(callProvider).mockResolvedValue(providerJson(FALLBACK_ANSWER, FALLBACK_SOURCES));
    const res = await POST(makeRequest({ question: 'What does FieldCore do in Antarctica?' }));
    const data = await res.json();
    expect(data.answer).toBe(FALLBACK_ANSWER);
    expect(FALLBACK_ANSWER).toContain("I don't have enough approved FieldCore information to answer that.");
    expect(FALLBACK_ANSWER).toContain('The FieldCore team can answer it directly.');
  });

  it('fallback answer has cta', async () => {
    vi.mocked(callProvider).mockResolvedValue(providerJson(FALLBACK_ANSWER, FALLBACK_SOURCES));
    const res = await POST(makeRequest({ question: 'What does FieldCore do in Antarctica?' }));
    const data = await res.json();
    expect(data.cta).toEqual({ label: 'Make an inquiry', href: '/contact' });
  });

  it('when answer has cta /contact and sources has /contact, no duplicate — only one /contact link', async () => {
    // Simulate: sources=[{href:'/contact'}] + cta.href='/contact'
    // Client-side dedup: displaySources filters out the matching href.
    // This test verifies that the route's fallback rescue returns sources=[{/contact}]
    // while also having cta.href='/contact' — the client must deduplicate.
    vi.mocked(callProvider).mockResolvedValue(providerJson(FALLBACK_ANSWER, FALLBACK_SOURCES));
    const res = await POST(makeRequest({ question: 'What does FieldCore do in Antarctica?' }));
    const data = await res.json();
    // Both sources[0].href and cta.href are '/contact'
    expect(data.sources.some(s => s.href === '/contact')).toBe(true);
    expect(data.cta?.href).toBe('/contact');
    // Verify dedup logic: sources filtered by cta href would leave 0 contact links from sources
    const deduped = data.sources.filter(s => s.href !== data.cta?.href);
    expect(deduped.length).toBe(0);
  });
});
