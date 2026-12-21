import { chromium } from 'playwright';

const VIEWPORTS = [
  { label: '1920px', width: 1920, height: 900 },
  { label: '1440px', width: 1440, height: 900 },
  { label: '1280px', width: 1280, height: 900 },
  { label: '1024px', width: 1024, height: 900 },
  { label: '768px',  width: 768,  height: 900 },
  { label: '375px',  width: 375,  height: 812 },
  { label: '320px',  width: 320,  height: 568 },
];

const browser = await chromium.launch();
const page    = await browser.newPage();

// ── DOM content check (once) ──────────────────────────────────────────────────
await page.setViewportSize({ width: 1440, height: 900 });
await page.goto('http://localhost:3001/security-trust', { waitUntil: 'domcontentloaded' });

console.log('\n═══ DOM CONTENT ═══');
const items = await page.$$eval('.st-asm-item', els =>
  els.map(el => ({
    num:    el.querySelector('.st-asm-num')?.textContent?.trim()    ?? '—',
    name:   el.querySelector('.st-asm-name')?.textContent?.trim()   ?? '—',
    status: el.querySelector('.st-asm-status')?.textContent?.trim() ?? '—',
    desc:   el.querySelector('.st-asm-desc')?.textContent?.trim()   ?? '—',
  }))
);
items.forEach(i => console.log(`  ${i.num}  ${i.name}  [${i.status}]  "${i.desc}"`));

const disclosure = await page.$eval('.st-asm-disclosure', el => el.textContent.trim()).catch(() => '(not found)');
console.log(`\n  Disclosure: "${disclosure}"`);

const eyebrow = await page.$eval('.st-asm-eyebrow', el => el.textContent.trim()).catch(() => '(not found)');
console.log(`  Eyebrow: "${eyebrow}"`);

// ── Layout check at each breakpoint ──────────────────────────────────────────
console.log('\n═══ LAYOUT PER BREAKPOINT ═══');
for (const vp of VIEWPORTS) {
  await page.setViewportSize({ width: vp.width, height: vp.height });
  await page.waitForTimeout(120);

  const metrics = await page.$$eval('.st-asm-item', els => {
    return els.map(el => {
      const r = el.getBoundingClientRect();
      const cs = window.getComputedStyle(el);
      return {
        left:         Math.round(r.left),
        top:          Math.round(r.top),
        width:        Math.round(r.width),
        borderRight:  cs.borderRightStyle !== 'none' ? cs.borderRightWidth : 'none',
      };
    });
  });

  // Detect how many distinct top-positions exist (= rows)
  const tops = [...new Set(metrics.map(m => m.top))].sort((a, b) => a - b);
  const cols = metrics.filter(m => m.top === tops[0]).length;

  // Check for horizontal overflow
  const bodyWidth   = await page.evaluate(() => document.documentElement.scrollWidth);
  const overflow    = bodyWidth > vp.width;
  const overflowAmt = bodyWidth - vp.width;

  // Check separators visible on first row
  const separatorsOnRow1 = metrics
    .filter(m => m.top === tops[0])
    .map(m => m.borderRight !== 'none' && m.borderRight !== '0px' ? '|' : '·')
    .join(' ');

  console.log(
    `  ${vp.label.padEnd(8)}  rows=${tops.length}  cols/row1=${cols}  ` +
    `separators=[${separatorsOnRow1}]  ` +
    `overflow=${overflow ? `YES +${overflowAmt}px` : 'no'}`
  );

  // Check items don't collide (left of item n+1 >= left+width of item n within same row)
  let collisions = 0;
  const row1items = metrics.filter(m => m.top === tops[0]);
  for (let i = 0; i < row1items.length - 1; i++) {
    if (row1items[i+1].left < row1items[i].left + row1items[i].width) collisions++;
  }
  if (collisions) console.log(`    ⚠  ${collisions} collision(s) in row 1`);
}

// ── Screenshots ───────────────────────────────────────────────────────────────
console.log('\n═══ SCREENSHOTS ═══');
for (const vp of VIEWPORTS) {
  await page.setViewportSize({ width: vp.width, height: vp.height });
  await page.waitForTimeout(80);

  // Scroll the module into view and screenshot just that region
  const box = await page.$eval('.st-asm-wrap', el => {
    el.scrollIntoView({ block: 'center' });
    const r = el.getBoundingClientRect();
    return { x: Math.max(0, r.left - 8), y: Math.max(0, r.top - 8), width: r.width + 16, height: r.height + 16 };
  });

  const path = `scripts/screenshot-${vp.label.replace('px','')}.png`;
  await page.screenshot({ path, clip: box });
  console.log(`  saved ${path}  (${Math.round(box.width)}×${Math.round(box.height)}px)`);
}

await browser.close();
console.log('\nDone.');
