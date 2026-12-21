// Ask FieldCore — server-side abuse control.
//
// In-memory sliding-window rate limiter per client IP.
// Note: does not persist across serverless function cold starts.
// For production high-traffic use, replace with a persistent store
// (e.g. Upstash Redis, Vercel KV). The current approach still provides
// meaningful per-instance protection and is compatible with the existing
// server infrastructure (no external dependencies).

const requests = new Map(); // ip → timestamp[]
const WINDOW_MS = 60_000;  // 1 minute
const MAX_PER_WINDOW = 20;
// Relaxed limit for local owner testing — selected only when NODE_ENV is
// 'development' (next dev). Production value is unchanged.
const MAX_PER_WINDOW_DEV = 1000;

// Max question length enforced both here and in the client.
export const MAX_INPUT_LENGTH = 500;

// Periodically prune stale IP entries to bound memory usage.
let lastPrune = Date.now();
function maybePrune() {
  const now = Date.now();
  if (now - lastPrune < 120_000) return;
  lastPrune = now;
  for (const [key, timestamps] of requests) {
    const fresh = timestamps.filter(t => now - t < WINDOW_MS);
    if (fresh.length === 0) requests.delete(key);
    else requests.set(key, fresh);
  }
}

/**
 * Returns true if the request is allowed, false if the rate limit is exceeded.
 * Adds the current timestamp to the window on success.
 */
export function checkRateLimit(ip) {
  maybePrune();
  const now = Date.now();
  const key = typeof ip === 'string' && ip ? ip : 'unknown';
  const window = (requests.get(key) ?? []).filter(t => now - t < WINDOW_MS);
  const limit = process.env.NODE_ENV === 'development' ? MAX_PER_WINDOW_DEV : MAX_PER_WINDOW;
  if (window.length >= limit) return false;
  window.push(now);
  requests.set(key, window);
  return true;
}
