// Ask About FieldCore — provider response parser.
//
// Extracts and validates the JSON shape returned by the model provider.
// Handles Markdown code-fence wrappers (```json … ```) that some models
// emit despite being instructed to return plain JSON.
//
// Returns { answer: string, sources: Array, followups?: string[] } on success.
// Returns { answer: FALLBACK_ANSWER, sources: FALLBACK_SOURCES } on any
// parsing or shape failure. NEVER returns raw model text as the answer.

import { FALLBACK_ANSWER, FALLBACK_SOURCES } from '@/lib/askValidator';

// Strip a single surrounding Markdown code fence if present.
// Handles ```json, ```JSON, or plain ``` (any case, optional whitespace).
function stripCodeFence(s) {
  return s
    .replace(/^```[a-z]*[ \t]*\n?/i, '')
    .replace(/\n?```[ \t]*$/i, '')
    .trim();
}

// Extract the first balanced JSON object from a string using brace-depth
// counting. Respects JSON string literals and backslash escapes so that
// braces inside string values do not confuse the depth counter.
function extractJsonObject(s) {
  let depth = 0;
  let inString = false;
  let escape = false;
  let start = -1;

  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (escape)              { escape = false; continue; }
    if (ch === '\\' && inString) { escape = true;  continue; }
    if (ch === '"')          { inString = !inString; continue; }
    if (inString)            continue;
    if (ch === '{') {
      if (depth === 0) start = i;
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth === 0 && start !== -1) return s.slice(start, i + 1);
    }
  }
  return null;
}

// Attempt JSON.parse and validate the expected shape.
// Returns { answer, sources } on success, null on failure.
function tryParse(s) {
  if (!s) return null;
  try {
    const parsed = JSON.parse(s);
    if (parsed && typeof parsed.answer === 'string' && parsed.answer.trim()) {
      const result = {
        answer:  parsed.answer.trim(),
        sources: Array.isArray(parsed.sources) ? parsed.sources : [],
      };
      if (Array.isArray(parsed.followups)) result.followups = parsed.followups;
      return result;
    }
  } catch { /* fall through */ }
  return null;
}

export function parseProviderResponse(raw) {
  if (!raw) return { answer: FALLBACK_ANSWER, sources: FALLBACK_SOURCES };

  const trimmed = raw.trim();
  const cleaned = stripCodeFence(trimmed);

  // 1. Direct parse: try fence-stripped string first, then original trimmed.
  const direct = tryParse(cleaned) ?? tryParse(trimmed);
  if (direct) return direct;

  // 2. Balanced-brace extraction: handles JSON embedded in surrounding text.
  for (const s of [cleaned, trimmed]) {
    const result = tryParse(extractJsonObject(s));
    if (result) return result;
  }

  // 3. Structured failure — never return raw model text as the answer.
  return { answer: FALLBACK_ANSWER, sources: FALLBACK_SOURCES };
}
