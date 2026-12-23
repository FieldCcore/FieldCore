/**
 * Ask FieldCore — CTA field: route-level integration tests.
 *
 * Tests 1–5 verify server behaviour (route.js) with the real provider mocked.
 * Tests 6–7 live in AskFieldCore.test.jsx (client rendering).
 *
 * No real API calls: callProvider is mocked for the duration of this file.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock the provider module so callProvider is fully under test control.
vi.mock('@/lib/askProvider', () => ({
  isAskEnabled: vi.fn(() => true),
  getProvider:  vi.fn(() => 'anthropic'),
  callProvider: vi.fn(),
}));

import { POST } from '@/app/api/ask/route';
import { callProvider } from '@/lib/askProvider';
import { FALLBACK_ANSWER, FALLBACK_SOURCES } from '@/lib/askValidator';
import { _resetMemStoreForTest } from '@/lib/askRateLimit';

// Verbatim text from the ## COMMERCIAL MODEL / PRICING corpus section —
// must stay in sync with the constant in route.js.
const PRICING_KB_TEXT =
  "FieldCore does not publish pricing. Every engagement is scoped to the institution's " +
  "authorization use case and set out in an agreement. FieldCore does not provide estimates " +
  "or ballpark figures outside of a scoped conversation. To discuss your use case, contact FieldCore.";

function makeRequest(body, ip = '10.0.0.99') {
  return {
    headers: { get: (h) => h === 'x-forwarded-for' ? ip : null },
    json: async () => body,
  };
}

function providerJson(answer, sources = []) {
  return JSON.stringify({ answer, sources });
}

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

// ─────────────────────────────────────────────────────────────────────────────
// 1. Pricing question, valid provider answer → cta present
// ─────────────────────────────────────────────────────────────────────────────

describe('CTA-1 — Pricing question, valid answer → cta with label and href', () => {
  it('response includes cta.label = "Make an inquiry" and cta.href = "/contact"', async () => {
    vi.mocked(callProvider).mockResolvedValue(providerJson(
      "FieldCore does not publish pricing. Every engagement is scoped to the institution's " +
      "authorization use case and set out in an agreement. To discuss your use case, contact FieldCore.",
      [{ label: 'Contact FieldCore', href: '/contact' }],
    ));

    const res = await POST(makeRequest({ question: 'How much does it cost?' }));
    const data = await res.json();

    expect(data.cta).toEqual({ label: 'Make an inquiry', href: '/contact' });
  });

  it('"What is the pricing?" also receives cta', async () => {
    vi.mocked(callProvider).mockResolvedValue(providerJson(
      'FieldCore does not publish pricing. To discuss your use case, contact FieldCore.',
      [{ label: 'Contact FieldCore', href: '/contact' }],
    ));

    const res = await POST(makeRequest({ question: 'What is the pricing?' }));
    const data = await res.json();

    expect(data.cta).toBeDefined();
    expect(data.cta.label).toBe('Make an inquiry');
    expect(data.cta.href).toBe('/contact');
  });

  it('"Do you charge per user?" receives cta', async () => {
    vi.mocked(callProvider).mockResolvedValue(providerJson(
      'FieldCore does not publish pricing and is not designed as generic per-seat software. To discuss your use case, contact FieldCore.',
      [{ label: 'Contact FieldCore', href: '/contact' }],
    ));

    const res = await POST(makeRequest({ question: 'Do you charge per user?' }));
    const data = await res.json();

    expect(data.cta).toBeDefined();
    expect(data.cta.href).toBe('/contact');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 2. Pricing question, model returns FALLBACK_ANSWER → pricing rescue fires
// ─────────────────────────────────────────────────────────────────────────────

describe('CTA-2 — Pricing question, model returns fallback → answer replaced with pricing KB text', () => {
  it('answer is PRICING_KB_TEXT; cta is present', async () => {
    vi.mocked(callProvider).mockResolvedValue(providerJson(FALLBACK_ANSWER, FALLBACK_SOURCES));

    const res = await POST(makeRequest({ question: 'What is the pricing?' }));
    const data = await res.json();

    expect(data.answer).toBe(PRICING_KB_TEXT);
    expect(data.cta).toEqual({ label: 'Make an inquiry', href: '/contact' });
  });

  it('source for rescued pricing answer is /contact', async () => {
    vi.mocked(callProvider).mockResolvedValue(providerJson(FALLBACK_ANSWER, FALLBACK_SOURCES));

    const res = await POST(makeRequest({ question: 'How much does it cost?' }));
    const data = await res.json();

    expect(data.sources.some(s => s.href === '/contact')).toBe(true);
  });

  it('rescued pricing answer contains no digits or currency symbols', async () => {
    vi.mocked(callProvider).mockResolvedValue(providerJson(FALLBACK_ANSWER, FALLBACK_SOURCES));

    const res = await POST(makeRequest({ question: 'Can you give me a ballpark price?' }));
    const data = await res.json();

    expect(data.answer).not.toMatch(/[\d$€£¥₹]/);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 3. Non-pricing question, model returns FALLBACK_ANSWER → kept as-is; cta present
// ─────────────────────────────────────────────────────────────────────────────

describe('CTA-3 — Non-pricing question, fallback answer → kept; cta present', () => {
  it('answer stays as FALLBACK_ANSWER; cta is present', async () => {
    vi.mocked(callProvider).mockResolvedValue(providerJson(FALLBACK_ANSWER, FALLBACK_SOURCES));

    const res = await POST(makeRequest({ question: 'What does FieldCore do in Antarctica?' }));
    const data = await res.json();

    expect(data.answer).toBe(FALLBACK_ANSWER);
    expect(data.cta).toEqual({ label: 'Make an inquiry', href: '/contact' });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 4. Normal non-pricing answer → no cta
// ─────────────────────────────────────────────────────────────────────────────

describe('CTA-4 — Normal non-pricing answer → no cta', () => {
  it('response has no cta field', async () => {
    vi.mocked(callProvider).mockResolvedValue(providerJson(
      'FieldCore is authorization infrastructure for consequential institutional actions. ' +
      'It evaluates whether a specific actor is authorized to perform a consequential action.',
      [{ label: 'Platform', href: '/platform' }],
    ));

    const res = await POST(makeRequest({ question: 'What does FieldCore do?' }));
    const data = await res.json();

    expect(data.cta).toBeUndefined();
  });

  it('"How does FieldCore work?" has no cta', async () => {
    vi.mocked(callProvider).mockResolvedValue(providerJson(
      'FieldCore runs a six-stage authorization pipeline: Intake, Extract, Verify, ' +
      'Canonicalize, Evaluate, and Prove. Same inputs produce the same output.',
      [{ label: 'Platform', href: '/platform' }],
    ));

    const res = await POST(makeRequest({ question: 'How does FieldCore work?' }));
    const data = await res.json();

    expect(data.cta).toBeUndefined();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 5. 429 (rate-limited) response → no cta; existing contact source still present
// ─────────────────────────────────────────────────────────────────────────────

describe('CTA-5 — 429 response has no cta; contact source is present', () => {
  it('rate-limited response includes no cta field and sources include /contact', async () => {
    vi.mocked(callProvider).mockResolvedValue(providerJson(
      'FieldCore is authorization infrastructure.',
      [{ label: 'Platform', href: '/platform' }],
    ));

    const ip = `10.0.0.rl-${Math.random()}`;
    // Exhaust the hourly limit (20 requests)
    for (let i = 0; i < 20; i++) {
      await POST(makeRequest({ question: 'test' }, ip));
    }
    // 21st request → 429
    const res = await POST(makeRequest({ question: 'How much does it cost?' }, ip));
    const data = await res.json();

    expect(res.status).toBe(429);
    expect(data.cta).toBeUndefined();
    expect(data.sources.some(s => s.href === '/contact')).toBe(true);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 7. PRICING_KB_TEXT constant: no digits or currency symbols
// ─────────────────────────────────────────────────────────────────────────────

describe('CTA-7 — PRICING_KB_TEXT constant has no digits or currency symbols', () => {
  it('pricing KB text contains no digits', () => {
    expect(PRICING_KB_TEXT).not.toMatch(/\d/);
  });

  it('pricing KB text contains no currency symbols', () => {
    expect(PRICING_KB_TEXT).not.toMatch(/[$€£¥₹]/);
  });
});
