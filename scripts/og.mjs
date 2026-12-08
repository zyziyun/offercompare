// Renders public/og.png and public/og-en.png (1200x630) with Playwright.
import { chromium } from '@playwright/test';

const page = (lang) => {
  const zh = lang === 'zh';
  return `<!doctype html><html><head><meta charset="utf-8"><style>
body{margin:0;width:1200px;height:630px;background:#13263b;color:#fff;font-family:-apple-system,'PingFang SC','Helvetica Neue',sans-serif;display:flex;flex-direction:column;justify-content:center;padding:0 78px;box-sizing:border-box}
.k{display:flex;align-items:center;gap:16px;font-size:28px;color:#cfdbe8;font-weight:600}
h1{font-size:${zh ? 70 : 62}px;line-height:1.15;margin:26px 0 16px;letter-spacing:-0.5px}
p{font-size:32px;color:#f3c969;margin:0 0 36px;font-weight:600}
.bars{display:flex;gap:22px;align-items:flex-end}
.bar{border-radius:12px;padding:16px 22px;font-size:26px;font-weight:700;min-width:300px}
.us{background:#2463c7}.cn{background:#c4322f}
.bar small{display:block;font-size:20px;font-weight:500;opacity:.85}
</style></head><body>
<div class="k"><svg width="50" height="50" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#1d3956"/><rect x="12" y="20" width="16" height="30" rx="3" fill="#e5484d"/><rect x="36" y="12" width="16" height="38" rx="3" fill="#5b9cf5"/><path d="M10 54h44" stroke="#f3c969" stroke-width="4" stroke-linecap="round"/></svg>${zh ? '回国还是留美 · offercompare' : 'China vs US Offer · offercompare'}</div>
<h1>${zh ? '中美 offer 一年能攒下多少<br/>算上税、五险一金和房租' : 'What you keep in a year,<br/>after tax, benefits and rent'}</h1>
<p>${zh ? '联邦税 州税 RSU 401(k) · 北上深杭 五险一金 年终奖' : 'CA · WA · NY · TX vs Beijing · Shanghai · Shenzhen · Hangzhou'}</p>
<div class="bars"><div class="bar us"><small>${zh ? '美国 offer' : 'US offer'}</small>${zh ? '税后 − 房租 + 401(k)' : 'Net − rent + 401(k)'}</div><div class="bar cn"><small>${zh ? '国内 offer' : 'China offer'}</small>${zh ? '税后 − 房租 + 公积金' : 'Net − rent + housing fund'}</div></div>
</body></html>`;
};

const browser = await chromium.launch();
const p = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [lang, file] of [['zh', 'og.png'], ['en', 'og-en.png']]) {
  await p.setContent(page(lang));
  await p.screenshot({ path: new URL(`../public/${file}`, import.meta.url).pathname });
  console.log('wrote public/' + file);
}
await browser.close();
