// Full-page screenshots at 375, 768, 1280 and 1440 px.
// Usage: node scripts/screens.mjs <base-url> <out-dir> [path ...]
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const [base, out, ...paths] = process.argv.slice(2);
if (!base || !out) {
  console.error('usage: node scripts/screens.mjs <base-url> <out-dir> [path ...]');
  process.exit(1);
}
const list = paths.length ? paths : ['/zh/', '/en/', '/fr/', '/es/', '/zh/scenarios/nyc-400k-vs-shanghai-1-5m/', '/en/sources/'];
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
for (const w of [375, 768, 1280, 1440]) {
  const page = await browser.newPage({ viewport: { width: w, height: 900 } });
  for (const p of list) {
    await page.goto(base + p, { waitUntil: 'networkidle' });
    const name = p.replace(/^\/|\/$/g, '').replace(/\//g, '_') || 'root';
    await page.screenshot({ path: `${out}/${name}_${w}.png`, fullPage: true });
  }
  await page.close();
}
await browser.close();
console.log(`wrote ${list.length * 4} screenshots to ${out}`);
