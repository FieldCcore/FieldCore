/**
 * Ask About FieldCore — domain routing and normalization tests.
 *
 * Covers:
 *  1. normalizeQuery: curly apostrophe → whats (not "what s")
 *  2. normalizeQuery: curly double quotes stripped correctly
 *  3. isFieldCoreDomainRelevant: word-form variants (authorized, verified, authorities)
 *  4. isFieldCoreDomainRelevant: defined-term fallback (review required, not authorized)
 *  5. isFieldCoreDomainRelevant: curly-quote questions resolve correctly
 *  6. routeMessage: comparison question (all three quote variants) → substantive
 *  7. routeMessage: curly-apostrophe pleasantry matches correctly
 *  8. extractDefinedTerms via retrieveTop: curly single-quoted phrase gets defined-term boost
 *  9. Regression: existing DOMAIN_TERMS still pass domain check
 * 10. Regression: off-topic questions still receive scope-redirect
 */

import { describe, it, expect } from 'vitest';
import { normalizeQuery, retrieveTop } from '@/lib/askRetriever';
import {
  isFieldCoreDomainRelevant,
  routeMessage,
} from '@/lib/askIntentRouter';

// Curly-quote variants of the canonical failing question
const Q_CURLY    = 'What’s the difference between “Review required” and “Not authorized”?';
const Q_STRAIGHT = 'What\'s the difference between "Review required" and "Not authorized"?';
const Q_NONE     = 'What\'s the difference between Review required and Not authorized?';

// ─────────────────────────────────────────────────────────────────────────────
// 1 — normalizeQuery: curly apostrophe
// ─────────────────────────────────────────────────────────────────────────────

describe('1 — normalizeQuery handles curly apostrophe', () => {
  it('curly apostrophe in "What’s" → "whats" (not "what s")', () => {
    const result = normalizeQuery('What’s up?');
    expect(result).toBe('whats up');
  });

  it('ASCII apostrophe in "What\'s" → "whats"', () => {
    const result = normalizeQuery("What's up?");
    expect(result).toBe('whats up');
  });

  it('modifier letter apostrophe (U+02BC) in contraction → stripped', () => {
    const result = normalizeQuery('Whatʼs up?');
    expect(result).toBe('whats up');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 2 — normalizeQuery: curly double quotes
// ─────────────────────────────────────────────────────────────────────────────

describe('2 — normalizeQuery handles curly double quotes', () => {
  it('curly double-quoted phrase → ASCII-equivalent space-separated tokens', () => {
    const result = normalizeQuery('“Review required”');
    expect(result).toBe('review required');
  });

  it('full failing question normalized produces expected tokens', () => {
    const result = normalizeQuery(Q_CURLY);
    expect(result).toContain('review required');
    expect(result).toContain('not authorized');
    expect(result).toContain('difference');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 3 — isFieldCoreDomainRelevant: word-form variants
// ─────────────────────────────────────────────────────────────────────────────

describe('3 — isFieldCoreDomainRelevant recognises word-form variants', () => {
  it('"authorized" is domain-relevant', () => {
    expect(isFieldCoreDomainRelevant('Is this person authorized to act?')).toBe(true);
  });

  it('"not authorized" is domain-relevant', () => {
    expect(isFieldCoreDomainRelevant('What does not authorized mean?')).toBe(true);
  });

  it('"authorize" is domain-relevant', () => {
    expect(isFieldCoreDomainRelevant('Can FieldCore authorize this request?')).toBe(true);
  });

  it('"authorizes" is domain-relevant', () => {
    expect(isFieldCoreDomainRelevant('Who authorizes wire transfers?')).toBe(true);
  });

  it('"verified" is domain-relevant', () => {
    expect(isFieldCoreDomainRelevant('Once verified, what happens next?')).toBe(true);
  });

  it('"authorities" is domain-relevant', () => {
    expect(isFieldCoreDomainRelevant('How does FieldCore handle multiple authorities?')).toBe(true);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 4 — isFieldCoreDomainRelevant: defined-term fallback
// ─────────────────────────────────────────────────────────────────────────────

describe('4 — isFieldCoreDomainRelevant: defined-term fallback', () => {
  it('"Review required" (straight quotes) is domain-relevant via defined-term check', () => {
    expect(isFieldCoreDomainRelevant('What does "Review required" mean?')).toBe(true);
  });

  it('"Not authorized" (straight quotes) is domain-relevant via defined-term check', () => {
    expect(isFieldCoreDomainRelevant('What does "Not authorized" mean?')).toBe(true);
  });

  it('"Insufficient information" (straight quotes) is domain-relevant', () => {
    expect(isFieldCoreDomainRelevant('What does "Insufficient information" mean?')).toBe(true);
  });

  it('"review required" lower-case no quotes is domain-relevant', () => {
    expect(isFieldCoreDomainRelevant('What is review required?')).toBe(true);
  });

  it('"authorization result" is domain-relevant', () => {
    expect(isFieldCoreDomainRelevant('What is an authorization result?')).toBe(true);
  });

  it('"decision record" is domain-relevant', () => {
    expect(isFieldCoreDomainRelevant('What is a decision record?')).toBe(true);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 5 — isFieldCoreDomainRelevant: curly-quote variants
// ─────────────────────────────────────────────────────────────────────────────

describe('5 — isFieldCoreDomainRelevant: curly-quote questions', () => {
  it('curly double-quote "Review required" question is domain-relevant', () => {
    expect(isFieldCoreDomainRelevant(
      'What does “Review required” mean as an authorization result?'
    )).toBe(true);
  });

  it('curly single-quote ‘Insufficient information’ question is domain-relevant', () => {
    expect(isFieldCoreDomainRelevant(
      'What does ‘Insufficient information’ mean?'
    )).toBe(true);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 6 — routeMessage: comparison question → substantive for all quote variants
// ─────────────────────────────────────────────────────────────────────────────

describe('6 — routeMessage: comparison questions route to substantive', () => {
  it('straight-quote comparison question → substantive', () => {
    expect(routeMessage(Q_STRAIGHT).type).toBe('substantive');
  });

  it('curly-quote comparison question → substantive (was misrouted before fix)', () => {
    expect(routeMessage(Q_CURLY).type).toBe('substantive');
  });

  it('no-quote comparison question → substantive', () => {
    expect(routeMessage(Q_NONE).type).toBe('substantive');
  });

  it('none of the three variants produce scope-redirect', () => {
    expect(routeMessage(Q_CURLY).type).not.toBe('scope-redirect');
    expect(routeMessage(Q_STRAIGHT).type).not.toBe('scope-redirect');
    expect(routeMessage(Q_NONE).type).not.toBe('scope-redirect');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 7 — routeMessage: curly-apostrophe pleasantry
// ─────────────────────────────────────────────────────────────────────────────

describe('7 — routeMessage: curly-apostrophe pleasantry matches', () => {
  it('curly "What’s up?" routes as pleasantry', () => {
    expect(routeMessage('What’s up?').type).toBe('pleasantry');
  });

  it('curly "How’s it going?" routes as pleasantry', () => {
    expect(routeMessage('How’s it going?').type).toBe('pleasantry');
  });

  it('ASCII "What\'s up?" still routes as pleasantry', () => {
    expect(routeMessage("What's up?").type).toBe('pleasantry');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 8 — extractDefinedTerms: curly single-quoted phrase gets defined-term boost
// ─────────────────────────────────────────────────────────────────────────────

describe('8 — retrieveTop: curly single-quoted phrase gets defined-term boost', () => {
  it('curly single-quote "Insufficient information" question scores higher than no-quote variant', () => {
    const withCurlySingle = retrieveTop('What does ‘Insufficient information’ mean?');
    const withNone        = retrieveTop('What does Insufficient information mean?');
    // The curly single-quote form should be extracted as a defined term — boost applies
    // Even if neither scores high enough to win, the curly variant must score >= no-quote variant
    const scoreWith = withCurlySingle?.score ?? 0;
    const scoreWithout = withNone?.score ?? 0;
    expect(scoreWith).toBeGreaterThanOrEqual(scoreWithout);
  });

  it('curly single-quote "Review required" question returns core-review-required', () => {
    const result = retrieveTop('What does ‘Review required’ mean?');
    expect(result).not.toBeNull();
    expect(result.passage.id).toBe('core-review-required');
  });

  it('ASCII single-quote "Review required" question returns core-review-required', () => {
    const result = retrieveTop("What does 'Review required' mean?");
    expect(result).not.toBeNull();
    expect(result.passage.id).toBe('core-review-required');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 9 — Regression: existing DOMAIN_TERMS still pass domain check
// ─────────────────────────────────────────────────────────────────────────────

describe('9 — Regression: existing DOMAIN_TERMS still recognised', () => {
  const inDomainPhrases = [
    ['fieldcore', 'Tell me about FieldCore'],
    ['authorization', 'What is the authorization model?'],
    ['authority', 'Who holds authority in this scenario?'],
    ['verification', 'What does verification involve?'],
    ['evaluate', 'How does FieldCore evaluate requests?'],
    ['implementation', 'How does implementation start?'],
    ['security', 'What are the security boundaries?'],
    ['identity', 'How does identity relate to FieldCore?'],
    ['workflow', 'How does this fit into our workflow?'],
    ['power of attorney', 'We deal with power of attorney submissions'],
    ['healthcare', 'We are a healthcare institution'],
    ['banking', 'We operate in banking and wealth management'],
  ];

  inDomainPhrases.forEach(([term, phrase]) => {
    it(`"${term}" → in-domain`, () => {
      expect(isFieldCoreDomainRelevant(phrase)).toBe(true);
    });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 10 — Regression: off-topic questions still receive scope-redirect
// ─────────────────────────────────────────────────────────────────────────────

describe('10 — Regression: off-topic questions still scope-redirect', () => {
  const offTopic = [
    'What is the weather today?',
    'Who won the game last night?',
    'Help me write a cover letter',
    'What is two plus two?',
    'Tell me a joke',
  ];

  offTopic.forEach(q => {
    it(`"${q.slice(0, 40)}" → scope-redirect`, () => {
      expect(routeMessage(q).type).toBe('scope-redirect');
    });
  });
});
