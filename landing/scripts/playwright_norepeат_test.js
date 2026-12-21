/**
 * Headless Playwright — no-repeat / three-turn conversation test.
 * Run from project root: node scripts/playwright_norepeат_test.js
 *
 * Tests via the real API (localhost:3001) using Playwright's fetch, so
 * the full route.js pipeline executes (rate-limit, intent-router, provider,
 * validator, rescue retry).
 *
 * Exits 0 on success, 1 on any assertion failure.
 */

const { chromium } = require('playwright');

const BASE = 'http://localhost:3001/api/ask';
const HEADERS = { 'Content-Type': 'application/json' };
const FALLBACK_PREFIX = "I don't have enough approved FieldCore information";

let pass = 0;
let fail = 0;

function assert(label, condition) {
  if (condition) {
    console.log(`  PASS  ${label}`);
    pass++;
  } else {
    console.error(`  FAIL  ${label}`);
    fail++;
  }
}

async function post(page, body) {
  return page.evaluate(async ({ url, headers, body }) => {
    const r = await fetch(url, { method: 'POST', headers, body });
    return r.json();
  }, { url: BASE, headers: HEADERS, body: JSON.stringify(body) });
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  try {
    // ── Scenario 1: Three-turn banking POA → execution follow-up ─────────────
    console.log('\n[1] Three-turn banking POA conversation');

    const t1 = await post(page, { question: 'Is FieldCore HIPAA compliant?' });
    const t1A = t1.answer;
    assert('T1 returns non-empty answer', t1A && t1A.length > 0);

    const t2 = await post(page, {
      question: 'Someone sends our bank a power of attorney and asks to wire funds from an elderly client account. How would FieldCore handle that?',
      history: [
        { role: 'user', content: 'Is FieldCore HIPAA compliant?' },
        { role: 'assistant', content: t1A },
      ],
    });
    const t2A = t2.answer;
    assert('T2 returns non-empty answer', t2A && t2A.length > 0);
    assert('T2 is not FALLBACK', !t2A.startsWith(FALLBACK_PREFIX));

    const t3 = await post(page, {
      question: 'So would FieldCore have blocked the wire automatically?',
      history: [
        { role: 'user', content: 'Is FieldCore HIPAA compliant?' },
        { role: 'assistant', content: t1A },
        { role: 'user', content: 'Someone sends our bank a power of attorney and asks to wire funds from an elderly client account. How would FieldCore handle that?' },
        { role: 'assistant', content: t2A },
      ],
    });
    const t3A = t3.answer;
    assert('T3 is not FALLBACK', !t3A.startsWith(FALLBACK_PREFIX));
    assert('T3 contains execution-boundary content', /execut|institution|decision/i.test(t3A));
    const t3Hrefs = (t3.sources || []).map(s => s.href);
    assert('T3 sources include /platform or /solutions/banking-wealth',
      t3Hrefs.includes('/platform') || t3Hrefs.includes('/solutions/banking-wealth'));
    console.log(`  T3 answer: ${t3A.slice(0, 120)}`);

    // ── Scenario 2: Law-firm follow-up ──────────────────────────────────────
    console.log('\n[2] Law-firm execution follow-up');

    const lf1 = await post(page, { question: 'We run a law firm. What would FieldCore do for us?' });
    const lf1A = lf1.answer;
    assert('LF T1 non-empty', lf1A && lf1A.length > 0);

    const lf2 = await post(page, {
      question: 'Could FieldCore stop a transaction for one of our clients?',
      history: [
        { role: 'user', content: 'We run a law firm. What would FieldCore do for us?' },
        { role: 'assistant', content: lf1A },
      ],
    });
    const lf2A = lf2.answer;
    assert('LF T2 not FALLBACK', !lf2A.startsWith(FALLBACK_PREFIX));
    assert('LF T2 execution-boundary content', /execut|institution|evaluat/i.test(lf2A));
    assert('LF T2 replyType substantive', lf2.replyType === 'substantive');
    console.log(`  LF T2 answer: ${lf2A.slice(0, 120)}`);

    // ── Scenario 3: Genuine repeat ──────────────────────────────────────────
    console.log('\n[3] Genuine repeat: same question twice');

    const rq = 'How would FieldCore handle a power of attorney for a wire transfer?';
    const r1 = await post(page, { question: rq });
    const r1A = r1.answer;
    const r2 = await post(page, {
      question: rq,
      history: [{ role: 'user', content: rq }, { role: 'assistant', content: r1A }],
    });
    const r2A = r2.answer;
    const norm = s => s.toLowerCase().replace(/\s+/g, ' ').trim();
    assert('Repeat: second answer differs', norm(r2A) !== norm(r1A));
    assert('Repeat: second answer not FALLBACK', !r2A.startsWith(FALLBACK_PREFIX));
    assert('Repeat: second answer non-empty', r2A.length > 0);

  } finally {
    await browser.close();
  }

  console.log(`\n${'─'.repeat(50)}`);
  console.log(`  Results: ${pass} passed, ${fail} failed`);
  process.exit(fail > 0 ? 1 : 0);
})();
