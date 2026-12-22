// Ask FieldCore — per-visitor rate limiter.
//
// Fixed UTC windows: 20 requests/hour and 50 requests/day per visitor.
// Visitor key: SHA-256(IP) — raw IP is never stored or logged.
//
// Store: Upstash Redis REST API (fetch-based, no SDK) when
//   UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN
//   or KV_REST_API_URL + KV_REST_API_TOKEN are set.
// Fallback: in-memory Map (per-instance, lost on cold start).
// Fail-open: if the Upstash call throws, the request is allowed.

import { createHash } from 'crypto';

export const MAX_INPUT_LENGTH = 500;

const HOURLY_LIMIT     = 20;
const DAILY_LIMIT      = 50;
const HOURLY_LIMIT_DEV = 1000;
const DAILY_LIMIT_DEV  = 1000;

function getLimits() {
  return process.env.NODE_ENV === 'development'
    ? { hourly: HOURLY_LIMIT_DEV, daily: DAILY_LIMIT_DEV }
    : { hourly: HOURLY_LIMIT,     daily: DAILY_LIMIT };
}

function hashIp(ip) {
  const raw = (typeof ip === 'string' && ip) ? ip : 'unknown';
  return createHash('sha256').update(raw).digest('hex');
}

// --- UTC window key helpers ---

function utcHourKey(now) {
  const d = new Date(now);
  return (
    String(d.getUTCFullYear()) +
    String(d.getUTCMonth() + 1).padStart(2, '0') +
    String(d.getUTCDate()).padStart(2, '0') +
    String(d.getUTCHours()).padStart(2, '0')
  );
}

function utcDayKey(now) {
  const d = new Date(now);
  return (
    String(d.getUTCFullYear()) +
    String(d.getUTCMonth() + 1).padStart(2, '0') +
    String(d.getUTCDate()).padStart(2, '0')
  );
}

function secondsUntilNextHour(now) {
  const d    = new Date(now);
  const next = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), d.getUTCHours() + 1);
  return Math.max(1, Math.ceil((next - now) / 1000));
}

function secondsUntilNextDay(now) {
  const d    = new Date(now);
  const next = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1);
  return Math.max(1, Math.ceil((next - now) / 1000));
}

// --- Upstash REST store ---

function upstashConfig() {
  const url   = process.env.UPSTASH_REDIS_REST_URL   || process.env.KV_REST_API_URL   || '';
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';
  return (url && token) ? { url, token } : null;
}

async function upstashCheck(hash, now) {
  const cfg  = upstashConfig();
  if (!cfg) return null;

  const hKey = `ask:rl:${hash}:h:${utcHourKey(now)}`;
  const dKey = `ask:rl:${hash}:d:${utcDayKey(now)}`;
  const hTTL = secondsUntilNextHour(now) + 1;
  const dTTL = secondsUntilNextDay(now)  + 1;

  const res = await fetch(`${cfg.url}/pipeline`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify([
      ['INCR',   hKey],
      ['EXPIRE', hKey, hTTL],
      ['INCR',   dKey],
      ['EXPIRE', dKey, dTTL],
    ]),
  });

  if (!res.ok) throw new Error(`Upstash pipeline ${res.status}`);

  const data = await res.json();
  // Pipeline response: [{result: n}, {result: 1}, {result: n}, {result: 1}]
  const hourCount = Number(data[0]?.result);
  const dayCount  = Number(data[2]?.result);
  if (!Number.isFinite(hourCount) || !Number.isFinite(dayCount)) {
    throw new Error('Upstash pipeline: unexpected result shape');
  }
  return { hourCount, dayCount };
}

// --- In-memory fallback ---

const memStore = new Map(); // key → { count: number, resetAt: number }
let lastMemPrune = 0;

function memPrune(now) {
  if (now - lastMemPrune < 120_000) return;
  lastMemPrune = now;
  for (const [k, v] of memStore) {
    if (v.resetAt <= now) memStore.delete(k);
  }
}

function memIncr(key, resetAt, now) {
  const entry = memStore.get(key);
  if (!entry || entry.resetAt <= now) {
    memStore.set(key, { count: 1, resetAt });
    return 1;
  }
  const count = entry.count + 1;
  memStore.set(key, { count, resetAt });
  return count;
}

function memCheck(hash, now) {
  memPrune(now);
  const d      = new Date(now);
  const hReset = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), d.getUTCHours() + 1);
  const dReset = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1);
  return {
    hourCount: memIncr(`${hash}:h:${utcHourKey(now)}`, hReset, now),
    dayCount:  memIncr(`${hash}:d:${utcDayKey(now)}`,  dReset, now),
  };
}

// Exported for test isolation only — do not call in application code.
export function _resetMemStoreForTest() {
  memStore.clear();
  lastMemPrune = 0;
}

// --- Main export ---

/**
 * Check per-visitor rate limit and increment counters.
 * Returns { allowed, retryAfterSeconds, store }.
 * Fail-open: if the Upstash call fails, allowed is true.
 */
export async function checkVisitorRateLimit(ip) {
  const now    = Date.now();
  const hash   = hashIp(ip);
  const limits = getLimits();

  let hourCount, dayCount, store;

  if (upstashConfig()) {
    try {
      ({ hourCount, dayCount } = await upstashCheck(hash, now));
      store = 'upstash';
    } catch {
      console.error('[Ask] Rate limit store unavailable — failing open');
      return { allowed: true, retryAfterSeconds: 0, store: 'upstash' };
    }
  } else {
    ({ hourCount, dayCount } = memCheck(hash, now));
    store = 'memory';
  }

  if (hourCount > limits.hourly) {
    return { allowed: false, retryAfterSeconds: secondsUntilNextHour(now), store };
  }
  if (dayCount > limits.daily) {
    return { allowed: false, retryAfterSeconds: secondsUntilNextDay(now), store };
  }
  return { allowed: true, retryAfterSeconds: 0, store };
}
