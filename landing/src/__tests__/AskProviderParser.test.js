/**
 * Ask About FieldCore — parseProviderResponse unit tests.
 *
 * Covers:
 *  1. Plain JSON → parsed correctly
 *  2. ```json fenced JSON → parsed correctly
 *  3. ``` fenced (no language) JSON → parsed correctly
 *  4. Fenced JSON with sources array containing objects (nested braces) → not truncated
 *  5. Leading/trailing whitespace and newlines → parsed correctly
 *  6. Braces inside string values → parsed correctly
 *  7. Malformed / non-JSON output → structured failure; raw text never returned as answer
 *  8. Shape check: missing or null answer field → fallback
 *  9. Shape check: empty or whitespace-only answer string → fallback
 * 10. Sources not an array → defaults to []
 * 11. followups field handling: present/absent/malformed
 */

import { describe, it, expect } from 'vitest';
import { parseProviderResponse } from '@/lib/askProviderParser';
import { FALLBACK_ANSWER, FALLBACK_SOURCES } from '@/lib/askValidator';

const VALID_SOURCES = [{ label: 'Platform', href: '/platform' }];

// Build a Markdown code-fenced string without template-literal backtick conflicts.
function fenced(lang, json) {
  return '```' + lang + '\n' + json + '\n' + '```';
}

// ─────────────────────────────────────────────────────────────────────────────
// 1 — Plain JSON
// ─────────────────────────────────────────────────────────────────────────────

describe('1 — Plain JSON parsed correctly', () => {
  it('parses answer and sources from plain JSON', () => {
    const raw = JSON.stringify({ answer: 'Hello from FieldCore.', sources: VALID_SOURCES });
    const result = parseProviderResponse(raw);
    expect(result.answer).toBe('Hello from FieldCore.');
    expect(result.sources).toEqual(VALID_SOURCES);
  });

  it('trims whitespace from the parsed answer', () => {
    const raw = JSON.stringify({ answer: '  Trimmed answer.  ', sources: [] });
    const result = parseProviderResponse(raw);
    expect(result.answer).toBe('Trimmed answer.');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 2 — ```json fenced JSON
// ─────────────────────────────────────────────────────────────────────────────

describe('2 — ```json fenced JSON parsed correctly', () => {
  it('strips ```json fence and parses the enclosed JSON', () => {
    const raw = fenced('json', JSON.stringify({ answer: 'Fenced json answer.', sources: VALID_SOURCES }));
    const result = parseProviderResponse(raw);
    expect(result.answer).toBe('Fenced json answer.');
    expect(result.sources).toEqual(VALID_SOURCES);
  });

  it('handles uppercase JSON language tag (```JSON)', () => {
    const raw = fenced('JSON', JSON.stringify({ answer: 'Upper-case fence.', sources: [] }));
    const result = parseProviderResponse(raw);
    expect(result.answer).toBe('Upper-case fence.');
  });

  it('handles pretty-printed JSON inside ```json fence (matches haiku output style)', () => {
    const raw = fenced('json', JSON.stringify({ answer: 'Pretty-printed.', sources: VALID_SOURCES }, null, 2));
    const result = parseProviderResponse(raw);
    expect(result.answer).toBe('Pretty-printed.');
    expect(result.sources).toEqual(VALID_SOURCES);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 3 — ``` fenced (no language) JSON
// ─────────────────────────────────────────────────────────────────────────────

describe('3 — ``` fenced (no language) JSON parsed correctly', () => {
  it('strips bare ``` fence and parses the enclosed JSON', () => {
    const raw = fenced('', JSON.stringify({ answer: 'No-language fence.', sources: VALID_SOURCES }));
    const result = parseProviderResponse(raw);
    expect(result.answer).toBe('No-language fence.');
    expect(result.sources).toEqual(VALID_SOURCES);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 4 — Nested braces in sources (not truncated by balanced extraction)
// ─────────────────────────────────────────────────────────────────────────────

describe('4 — Fenced JSON with nested braces in sources not truncated', () => {
  const multiSources = [
    { label: 'Banking & Wealth', href: '/solutions/banking-wealth' },
    { label: 'Platform', href: '/platform' },
  ];

  it('parses all sources, not just up to the first closing brace', () => {
    const raw = fenced('json', JSON.stringify({ answer: 'Banking answer.', sources: multiSources }));
    const result = parseProviderResponse(raw);
    expect(result.answer).toBe('Banking answer.');
    expect(result.sources).toHaveLength(2);
    expect(result.sources[0].href).toBe('/solutions/banking-wealth');
    expect(result.sources[1].href).toBe('/platform');
  });

  it('handles the exact pretty-printed haiku output shape (POA question)', () => {
    const raw =
      '```json\n' +
      '{\n' +
      '  "answer": "FieldCore ends at the authorization decision. The institution is responsible.",\n' +
      '  "sources": [\n' +
      '    {\n' +
      '      "label": "Banking & Wealth",\n' +
      '      "href": "/solutions/banking-wealth"\n' +
      '    },\n' +
      '    {\n' +
      '      "label": "Platform",\n' +
      '      "href": "/platform"\n' +
      '    }\n' +
      '  ]\n' +
      '}\n' +
      '```';
    const result = parseProviderResponse(raw);
    expect(result.answer).toContain('FieldCore ends');
    expect(result.sources).toHaveLength(2);
    expect(result.sources[0].href).toBe('/solutions/banking-wealth');
    expect(result.sources[1].href).toBe('/platform');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 5 — Leading/trailing whitespace and newlines
// ─────────────────────────────────────────────────────────────────────────────

describe('5 — Leading/trailing whitespace and newlines handled', () => {
  it('handles leading and trailing newlines around plain JSON', () => {
    const raw = '\n\n' + JSON.stringify({ answer: 'Whitespace answer.', sources: [] }) + '\n\n';
    const result = parseProviderResponse(raw);
    expect(result.answer).toBe('Whitespace answer.');
  });

  it('handles leading and trailing whitespace around fenced JSON', () => {
    const inner = JSON.stringify({ answer: 'Spaced fence.', sources: [] });
    const raw = '  \n' + fenced('json', inner) + '\n  ';
    const result = parseProviderResponse(raw);
    expect(result.answer).toBe('Spaced fence.');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 6 — Braces inside string values
// ─────────────────────────────────────────────────────────────────────────────

describe('6 — Braces inside string values parsed correctly', () => {
  it('handles curly braces in the answer text without confusing the depth counter', () => {
    const raw = JSON.stringify({
      answer: 'FieldCore evaluates {actor, action, resource} as a triple.',
      sources: VALID_SOURCES,
    });
    const result = parseProviderResponse(raw);
    expect(result.answer).toContain('{actor, action, resource}');
    expect(result.sources).toEqual(VALID_SOURCES);
  });

  it('handles escaped quotes inside string values', () => {
    const raw = JSON.stringify({
      answer: 'The result is "Review required".',
      sources: [],
    });
    const result = parseProviderResponse(raw);
    expect(result.answer).toContain('"Review required"');
  });

  it('handles multiple nested braces in the answer string', () => {
    const raw = JSON.stringify({
      answer: 'Actors {A} and {B} both require authority {C}.',
      sources: VALID_SOURCES,
    });
    const result = parseProviderResponse(raw);
    expect(result.answer).toContain('{A}');
    expect(result.answer).toContain('{B}');
    expect(result.answer).toContain('{C}');
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 7 — Malformed / non-JSON output → structured failure
// ─────────────────────────────────────────────────────────────────────────────

describe('7 — Malformed or non-JSON output returns structured failure', () => {
  it('returns FALLBACK for completely non-JSON input', () => {
    const result = parseProviderResponse('Sorry, I cannot answer that.');
    expect(result.answer).toBe(FALLBACK_ANSWER);
    expect(result.sources).toEqual(FALLBACK_SOURCES);
  });

  it('raw text is NEVER returned as the answer for non-JSON input', () => {
    const raw = 'Sorry, I cannot answer that.';
    expect(parseProviderResponse(raw).answer).not.toBe(raw);
    expect(parseProviderResponse(raw).answer).not.toContain('Sorry');
  });

  it('returns FALLBACK for truncated JSON', () => {
    expect(parseProviderResponse('{"answer": "Incomplete').answer).toBe(FALLBACK_ANSWER);
  });

  it('returns FALLBACK for null input', () => {
    expect(parseProviderResponse(null).answer).toBe(FALLBACK_ANSWER);
    expect(parseProviderResponse(null).sources).toEqual(FALLBACK_SOURCES);
  });

  it('returns FALLBACK for empty string input', () => {
    expect(parseProviderResponse('').answer).toBe(FALLBACK_ANSWER);
  });

  it('returns FALLBACK for whitespace-only input', () => {
    expect(parseProviderResponse('   ').answer).toBe(FALLBACK_ANSWER);
  });

  it('raw text from fenced but malformed content is NEVER returned as answer', () => {
    const raw = '```json\nNOT VALID JSON AT ALL\n```';
    const result = parseProviderResponse(raw);
    expect(result.answer).not.toContain('NOT VALID JSON');
    expect(result.answer).toBe(FALLBACK_ANSWER);
  });

  it('returns FALLBACK for an answer-less fenced block', () => {
    const raw = fenced('json', '{"something": "else"}');
    expect(parseProviderResponse(raw).answer).toBe(FALLBACK_ANSWER);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 8 — Shape check: missing or null answer field
// ─────────────────────────────────────────────────────────────────────────────

describe('8 — Shape check: missing or null answer field returns fallback', () => {
  it('returns FALLBACK when the answer field is absent', () => {
    const result = parseProviderResponse(JSON.stringify({ sources: VALID_SOURCES }));
    expect(result.answer).toBe(FALLBACK_ANSWER);
  });

  it('returns FALLBACK when the answer field is null', () => {
    const result = parseProviderResponse(JSON.stringify({ answer: null, sources: [] }));
    expect(result.answer).toBe(FALLBACK_ANSWER);
  });

  it('returns FALLBACK when the answer field is a number', () => {
    const result = parseProviderResponse(JSON.stringify({ answer: 42, sources: [] }));
    expect(result.answer).toBe(FALLBACK_ANSWER);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 9 — Shape check: empty or whitespace-only answer string
// ─────────────────────────────────────────────────────────────────────────────

describe('9 — Shape check: empty or whitespace-only answer string returns fallback', () => {
  it('returns FALLBACK when answer is an empty string', () => {
    expect(parseProviderResponse(JSON.stringify({ answer: '', sources: [] })).answer).toBe(FALLBACK_ANSWER);
  });

  it('returns FALLBACK when answer is only whitespace', () => {
    expect(parseProviderResponse(JSON.stringify({ answer: '   ', sources: [] })).answer).toBe(FALLBACK_ANSWER);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 10 — Sources not an array defaults to []
// ─────────────────────────────────────────────────────────────────────────────

describe('10 — Sources not an array defaults to empty array', () => {
  it('returns [] when sources field is absent', () => {
    const result = parseProviderResponse(JSON.stringify({ answer: 'Good answer.' }));
    expect(result.answer).toBe('Good answer.');
    expect(result.sources).toEqual([]);
  });

  it('returns [] when sources is a string', () => {
    const result = parseProviderResponse(JSON.stringify({ answer: 'Good answer.', sources: '/platform' }));
    expect(result.sources).toEqual([]);
  });

  it('returns [] when sources is null', () => {
    const result = parseProviderResponse(JSON.stringify({ answer: 'Good answer.', sources: null }));
    expect(result.sources).toEqual([]);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 11 — followups field handling
// ─────────────────────────────────────────────────────────────────────────────

describe('11 — followups field handling', () => {
  it('extracts followups when present and an array of strings', () => {
    const followups = ['What is a decision record?', 'Who holds the authority?', 'What comes next?'];
    const raw = JSON.stringify({ answer: 'Good answer.', sources: [], followups });
    const result = parseProviderResponse(raw);
    expect(result.followups).toEqual(followups);
  });

  it('followups absent → result has no followups property', () => {
    const raw = JSON.stringify({ answer: 'Good answer.', sources: [] });
    const result = parseProviderResponse(raw);
    expect(result.followups).toBeUndefined();
  });

  it('followups is a string (malformed) → still extracts answer, followups absent', () => {
    const raw = JSON.stringify({ answer: 'Good answer.', sources: [], followups: 'not an array' });
    const result = parseProviderResponse(raw);
    expect(result.answer).toBe('Good answer.');
    expect(result.followups).toBeUndefined();
  });

  it('followups is null (malformed) → still extracts answer, followups absent', () => {
    const raw = JSON.stringify({ answer: 'Good answer.', sources: [], followups: null });
    const result = parseProviderResponse(raw);
    expect(result.answer).toBe('Good answer.');
    expect(result.followups).toBeUndefined();
  });

  it('followups is a mixed array → still passes through; server validates per-item', () => {
    const raw = JSON.stringify({ answer: 'Good answer.', sources: [], followups: ['Valid?', 42, null] });
    const result = parseProviderResponse(raw);
    expect(result.followups).toEqual(['Valid?', 42, null]);
  });
});
