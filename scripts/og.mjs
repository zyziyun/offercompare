// Renders public/og-{zh,en,fr,es}.png (1200x630) with Playwright, from the locale files and tokens.
// Node 22.18+ runs the .ts imports directly.
import { chromium } from '@playwright/test';
import { zh } from '../src/core/i18n/zh.ts';
import { en } from '../src/core/i18n/en.ts';
import { fr } from '../src/core/i18n/fr.ts';
import { es } from '../src/core/i18n/es.ts';
import { tokens as c } from '../src/core/tokens.ts';

const page = (lang, m) => `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><style>
body{margin:0;width:1200px;height:630px;background:${c.navy};color:${c.onNavy};font-family:-apple-system,'PingFang SC','Helvetica Neue',sans-serif;display:flex;flex-direction:column;justify-content:center;padding:0 78px;box-sizing:border-box}
.k{display:flex;align-items:center;gap:16px;font-size:30px;color:${c.onNavyMuted};font-weight:600}
h1{font-size:${lang === 'zh' ? 68 : 58}px;line-height:1.15;margin:26px 0 16px;letter-spacing:-0.5px}
p{font-size:30px;color:${c.onNavyMuted};margin:0 0 36px;font-weight:600}
.bars{display:flex;gap:22px;align-items:flex-end}
.bar{border-radius:12px;padding:16px 22px;font-size:26px;font-weight:700;min-width:320px;background:${c.surface};color:${c.ink}}
.us{box-shadow:inset 8px 0 0 ${c.us}}.cn{box-shadow:inset 8px 0 0 ${c.cn}}
.bar small{display:block;font-size:20px;font-weight:600;color:${c.muted}}
</style></head><body>
<div class="k"><img src="data:image/svg+xml;base64,${Buffer.from(FAVICON).toString('base64')}" width="50" height="50">${m.og.kicker}</div>
<h1>${m.og.h1}</h1>
<p>${m.og.sub}</p>
<div class="bars"><div class="bar us"><small>${m.us}</small>${m.og.usBar}</div><div class="bar cn"><small>${m.cn}</small>${m.og.cnBar}</div></div>
</body></html>`;

import { readFileSync } from 'node:fs';
const FAVICON = readFileSync(new URL('../public/favicon.svg', import.meta.url), 'utf8');

const browser = await chromium.launch();
const p = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [lang, m] of Object.entries({ zh, en, fr, es })) {
  await p.setContent(page(lang, m));
  await p.screenshot({ path: new URL(`../public/og-${lang}.png`, import.meta.url).pathname });
  console.log(`wrote public/og-${lang}.png`);
}
await browser.close();
