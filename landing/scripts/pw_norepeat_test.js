const { chromium, request } = require('playwright');

const BASE = 'http://localhost:3001/api/ask';
const FALLBACK_PREFIX = "I don't have enough approved FieldCore information";

let pass = 0; let fail = 0;
function assert(label, condition) {
  if (condition) { console.log(`  PASS  ${label}`); pass++; }
  else { console.error(`  FAIL  ${label}`); fail++; }
}

async function post(ctx, body) {
  const r = await ctx.post(BASE, { data: body });
  return r.json();
}

(async () => {
  const ctx = await request.newContext();
  const browser = await chromium.launch({ headless: true });
  try {
    console.log('\n[1] Three-turn banking conversation');
    const t1 = await post(ctx, { question: 'Is FieldCore HIPAA compliant?' });
    assert('T1 non-empty', t1.answer && t1.answer.length > 0);

    const t2 = await post(ctx, {
      question: 'Someone sends our bank a power of attorney to wire funds from an elderly client account. How would FieldCore handle that?',
      history: [
        { role:'user',content:'Is FieldCore HIPAA compliant?' },
        { role:'assistant',content:t1.answer },
      ],
    });
    assert('T2 non-empty', t2.answer && t2.answer.length > 0);
    assert('T2 not FALLBACK', !t2.answer.startsWith(FALLBACK_PREFIX));

    const t3 = await post(ctx, {
      question: 'So would FieldCore have blocked the wire automatically?',
      history: [
        { role:'user',content:'Is FieldCore HIPAA compliant?' }, { role:'assistant',content:t1.answer },
        { role:'user',content:'Someone sends our bank a power of attorney to wire funds from an elderly client account. How would FieldCore handle that?' },
        { role:'assistant',content:t2.answer },
      ],
    });
    assert('T3 not FALLBACK', !t3.answer.startsWith(FALLBACK_PREFIX));
    assert('T3 execution-boundary content', /execut|institution|decision/i.test(t3.answer));
    const hrefs = (t3.sources||[]).map(s=>s.href);
    assert('T3 source /platform or /solutions/banking-wealth', hrefs.includes('/platform')||hrefs.includes('/solutions/banking-wealth'));
    console.log(`  T3: ${t3.answer.slice(0,130)}`);

    console.log('\n[2] Law-firm execution follow-up');
    const lf1 = await post(ctx, { question: 'We run a law firm. What would FieldCore do for us?' });
    const lf2 = await post(ctx, {
      question: 'Could FieldCore stop a transaction for one of our clients?',
      history: [{ role:'user',content:'We run a law firm. What would FieldCore do for us?' },{ role:'assistant',content:lf1.answer }],
    });
    assert('LF not FALLBACK', !lf2.answer.startsWith(FALLBACK_PREFIX));
    assert('LF execution-boundary', /execut|institution|evaluat/i.test(lf2.answer));
    assert('LF replyType substantive', lf2.replyType === 'substantive');
    console.log(`  LF: ${lf2.answer.slice(0,130)}`);

    console.log('\n[3] Genuine repeat');
    const rq = 'How would FieldCore handle a power of attorney for a wire transfer?';
    const r1 = await post(ctx, { question: rq });
    const r2 = await post(ctx, { question: rq, history: [{ role:'user',content:rq },{ role:'assistant',content:r1.answer }] });
    const norm = s => s.toLowerCase().replace(/\s+/g,' ').trim();
    assert('Repeat differs', norm(r2.answer) !== norm(r1.answer));
    assert('Repeat not FALLBACK', !r2.answer.startsWith(FALLBACK_PREFIX));

    // Browser screenshot of Ask UI
    console.log('\n[4] Browser homepage screenshot');
    const page = await browser.newPage();
    await page.goto('http://localhost:3001', { waitUntil: 'networkidle', timeout: 20000 });
    await page.screenshot({ path: 'scripts/pw_homepage.png' });
    console.log('  PASS  Screenshot saved to scripts/pw_homepage.png');

  } finally {
    await ctx.dispose();
    await browser.close();
  }
  console.log(`\n${'-'.repeat(50)}\n  Results: ${pass} passed, ${fail} failed`);
  process.exit(fail > 0 ? 1 : 0);
})();
