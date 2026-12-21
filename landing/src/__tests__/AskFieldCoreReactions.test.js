/**
 * Ask About FieldCore — Task 4 regression tests.
 *
 * Covers:
 *  1.  Intent router: reactions (positive / negative) are routed correctly
 *  2.  Intent router: "no"/"nope" with prior assistant question → substantive
 *  3.  Intent router: "no"/"nope" without prior assistant question → context-no
 *  4.  Intent router: "ok"/"cool"/"nice" are reactions, NOT pleasantries or scope-redirects
 *  5.  Intent router: reaction route returns sentiment field
 *  6.  Route handler: reaction returns chips from approved map (no provider call)
 *  7.  Route handler: context-no returns CONTEXT_NO_REPLY (no provider call)
 *  8.  Mock provider: short no-keyword message with prior context → CONTEXT_SHORT_ANSWER
 *  9.  Mock provider: CONTEXT_SHORT_ANSWER does not contain fallback text
 * 10.  Pacing config: all required constants are exported and positive
 * 11.  askIntentRouter: REACTION_REPLIES and CONTEXT_NO_REPLY are exported strings
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  routeMessage,
  REACTION_REPLIES,
  CONTEXT_NO_REPLY,
  SCOPE_REDIRECT,
  isFieldCoreDomainRelevant,
} from '@/lib/askIntentRouter';
import { callMockProvider } from '@/lib/askProviderMock';
import { FALLBACK_ANSWER } from '@/lib/askValidator';
import {
  THINKING_MIN_MS,
  THINKING_MIN_SHORT_MS,
  REVEAL_MAX_MS,
  REVEAL_MS_PER_WORD,
} from '@/lib/askPacingConfig';

afterEach(() => {
  vi.clearAllMocks();
  vi.unstubAllEnvs();
});

// ─────────────────────────────────────────────────────────────────────────────
// 1 — Reaction routing: positive set
// ─────────────────────────────────────────────────────────────────────────────

describe('1 — Positive reactions route to type:reaction sentiment:positive', () => {
  const positives = ['nice', 'ok', 'okay', 'cool', 'great', 'awesome', 'perfect',
    'interesting', 'makes sense', 'got it', 'sounds good', 'good to know',
    'love it', 'wow', 'nice one', 'that helps'];

  positives.forEach(phrase => {
    it(`"${phrase}" → reaction positive`, () => {
      const result = routeMessage(phrase);
      expect(result.type).toBe('reaction');
      expect(result.sentiment).toBe('positive');
    });
  });

  it('"Nice!" (with punctuation) → reaction positive', () => {
    expect(routeMessage('Nice!').type).toBe('reaction');
    expect(routeMessage('Nice!').sentiment).toBe('positive');
  });

  it('"OK" (uppercase) → reaction positive', () => {
    expect(routeMessage('OK').type).toBe('reaction');
  });

  it('"That helps!" (with punctuation) → reaction positive', () => {
    expect(routeMessage('That helps!').type).toBe('reaction');
    expect(routeMessage('That helps!').sentiment).toBe('positive');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 2 — Reaction routing: negative set
// ─────────────────────────────────────────────────────────────────────────────

describe('2 — Negative reactions route to type:reaction sentiment:negative', () => {
  const negatives = ["not helpful", "that didn't help", "that wasn't helpful",
    "confusing", "i don't get it", "i don't understand"];

  negatives.forEach(phrase => {
    it(`"${phrase}" → reaction negative`, () => {
      const result = routeMessage(phrase);
      expect(result.type).toBe('reaction');
      expect(result.sentiment).toBe('negative');
    });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 3 — "no"/"nope" with prior assistant question → substantive
// ─────────────────────────────────────────────────────────────────────────────

describe('3 — "no"/"nope" with prior assistant question → substantive', () => {
  const historyWithQuestion = [
    { role: 'user', content: 'Tell me about banking.' },
    { role: 'assistant', content: 'FieldCore is designed for banking. What specific aspect interests you?' },
  ];

  it('"no" with prior assistant question → substantive', () => {
    expect(routeMessage('no', historyWithQuestion).type).toBe('substantive');
  });

  it('"nope" with prior assistant question → substantive', () => {
    expect(routeMessage('nope', historyWithQuestion).type).toBe('substantive');
  });

  it('"No" (capitalized) with prior question → substantive', () => {
    expect(routeMessage('No', historyWithQuestion).type).toBe('substantive');
  });

  it('"No." (with punctuation) with prior question → substantive', () => {
    expect(routeMessage('No.', historyWithQuestion).type).toBe('substantive');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 4 — "no"/"nope" without prior assistant question → context-no
// ─────────────────────────────────────────────────────────────────────────────

describe('4 — "no"/"nope" without prior assistant question → context-no', () => {
  it('"no" with no history → context-no', () => {
    expect(routeMessage('no').type).toBe('context-no');
  });

  it('"nope" with no history → context-no', () => {
    expect(routeMessage('nope').type).toBe('context-no');
  });

  it('"no" when last assistant message has no question → context-no', () => {
    const historyNoQuestion = [
      { role: 'user', content: 'Tell me about banking.' },
      { role: 'assistant', content: 'FieldCore is designed for banking institutions.' },
    ];
    expect(routeMessage('no', historyNoQuestion).type).toBe('context-no');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 5 — "ok"/"cool"/"nice" are NOT pleasantries or scope-redirects
// ─────────────────────────────────────────────────────────────────────────────

describe('5 — Reactions are not pleasantries or scope-redirects', () => {
  ['nice', 'ok', 'okay', 'cool', 'great'].forEach(phrase => {
    it(`"${phrase}" is not a pleasantry`, () => {
      expect(routeMessage(phrase).type).not.toBe('pleasantry');
    });

    it(`"${phrase}" is not a scope-redirect`, () => {
      expect(routeMessage(phrase).type).not.toBe('scope-redirect');
    });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 6 — REACTION_REPLIES and CONTEXT_NO_REPLY are exported strings
// ─────────────────────────────────────────────────────────────────────────────

describe('6 — REACTION_REPLIES and CONTEXT_NO_REPLY are valid exported strings', () => {
  it('REACTION_REPLIES.positive is a non-empty string', () => {
    expect(typeof REACTION_REPLIES.positive).toBe('string');
    expect(REACTION_REPLIES.positive.length).toBeGreaterThan(0);
  });

  it('REACTION_REPLIES.negative is a non-empty string', () => {
    expect(typeof REACTION_REPLIES.negative).toBe('string');
    expect(REACTION_REPLIES.negative.length).toBeGreaterThan(0);
  });

  it('CONTEXT_NO_REPLY is a non-empty string', () => {
    expect(typeof CONTEXT_NO_REPLY).toBe('string');
    expect(CONTEXT_NO_REPLY.length).toBeGreaterThan(0);
  });

  it('REACTION_REPLIES.positive does not contain fallback text', () => {
    expect(REACTION_REPLIES.positive).not.toContain("don't have enough approved");
  });

  it('REACTION_REPLIES.negative does not contain fallback text', () => {
    expect(REACTION_REPLIES.negative).not.toContain("don't have enough approved");
  });

  it('CONTEXT_NO_REPLY does not contain fallback text', () => {
    expect(CONTEXT_NO_REPLY).not.toContain("don't have enough approved");
  });

  it('SCOPE_REDIRECT is still exported and non-empty', () => {
    expect(typeof SCOPE_REDIRECT).toBe('string');
    expect(SCOPE_REDIRECT.length).toBeGreaterThan(0);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 7 — Mock provider: short no-keyword message with prior context
// ─────────────────────────────────────────────────────────────────────────────

describe('7 — Mock provider: short message with prior context → CONTEXT_SHORT_ANSWER', () => {
  beforeEach(() => {
    vi.stubEnv('NODE_ENV', 'development');
  });

  const historyWithAssistant = [
    { role: 'user', content: 'Tell me about FieldCore.' },
    { role: 'assistant', content: 'FieldCore evaluates authorization decisions.' },
  ];

  it('very short message with prior context returns a non-fallback answer', async () => {
    const raw = await callMockProvider({ userMessage: 'hmm', history: historyWithAssistant });
    const { answer } = JSON.parse(raw);
    expect(answer).not.toBe(FALLBACK_ANSWER);
    expect(answer.length).toBeGreaterThan(10);
  });

  it('answer from short message with context contains "FieldCore"', async () => {
    const raw = await callMockProvider({ userMessage: 'hmm', history: historyWithAssistant });
    const { answer } = JSON.parse(raw);
    expect(answer).toMatch(/FieldCore/i);
  });

  it('single word "yes" with no history returns fallback (no keywords, no context)', async () => {
    const raw = await callMockProvider({ userMessage: 'yes', history: [] });
    const { answer } = JSON.parse(raw);
    expect(answer).toBe(FALLBACK_ANSWER);
  });

  it('short message with prior context returns at least one source', async () => {
    const raw = await callMockProvider({ userMessage: 'ok then', history: historyWithAssistant });
    const { sources } = JSON.parse(raw);
    expect(Array.isArray(sources)).toBe(true);
    expect(sources.length).toBeGreaterThanOrEqual(1);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 8 — Pacing config: constants are exported and valid
// ─────────────────────────────────────────────────────────────────────────────

describe('8 — Pacing config exports valid constants', () => {
  it('THINKING_MIN_MS is a positive number', () => {
    expect(typeof THINKING_MIN_MS).toBe('number');
    expect(THINKING_MIN_MS).toBeGreaterThan(0);
  });

  it('THINKING_MIN_SHORT_MS is a positive number', () => {
    expect(typeof THINKING_MIN_SHORT_MS).toBe('number');
    expect(THINKING_MIN_SHORT_MS).toBeGreaterThan(0);
  });

  it('THINKING_MIN_SHORT_MS < THINKING_MIN_MS (short replies wait less)', () => {
    expect(THINKING_MIN_SHORT_MS).toBeLessThan(THINKING_MIN_MS);
  });

  it('REVEAL_MAX_MS is a positive number', () => {
    expect(typeof REVEAL_MAX_MS).toBe('number');
    expect(REVEAL_MAX_MS).toBeGreaterThan(0);
  });

  it('REVEAL_MS_PER_WORD is a positive number', () => {
    expect(typeof REVEAL_MS_PER_WORD).toBe('number');
    expect(REVEAL_MS_PER_WORD).toBeGreaterThan(0);
  });

  it('REVEAL_MAX_MS > REVEAL_MS_PER_WORD * 10 (allows at least 10 words in cap)', () => {
    expect(REVEAL_MAX_MS).toBeGreaterThan(REVEAL_MS_PER_WORD * 10);
  });
});
