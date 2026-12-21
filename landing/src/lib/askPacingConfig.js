// Ask About FieldCore — pacing config.
//
// All timing constants live here so the owner can adjust them in one place.
// Imported by the client component only — no server dependencies.

/** Minimum thinking-indicator duration for substantive answers (ms). */
export const THINKING_MIN_MS = 1500;

/** Minimum thinking-indicator duration for fast reply types
 *  (pleasantries, reactions, context-no). */
export const THINKING_MIN_SHORT_MS = 800;

/** Hard cap on the typed-reveal duration regardless of answer length (ms). */
export const REVEAL_MAX_MS = 3000;

/** Target milliseconds per revealed word. At this rate a 60-word answer
 *  takes ~1500 ms and a 120-word answer takes ~3000 ms (the cap). */
export const REVEAL_MS_PER_WORD = 25;

/** Hard ceiling on any artificial pacing delay (ms). Real provider latency
 *  is never padded beyond this value. */
export const TOTAL_MAX_MS = 15000;
