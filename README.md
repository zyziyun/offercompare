# offercompare: 回国还是留美

Compare a US job offer with a China job offer on one screen. It shows what you save in a year after tax, social insurance, rent and spending, and the exchange rate at which the two offers break even.

Live: https://huiguo-or-liumei.pages.dev in Chinese, English, French and Spanish, at `/zh/`, `/en/`, `/fr/` and `/es/`. The bare domain picks a language from a saved choice, then the browser language, then English. Hosted on Cloudflare Pages: `npm run deploy`.

## What it models
- **US, tax year 2026:**
  - federal brackets and standard deduction, with the SALT cap under OBBBA
  - FICA, including Additional Medicare
  - 401(k) deferral limit and employer match, with RSUs and bonus taxed as wages
  - California, including SDI, the exemption credit phase-out and the 1% tax over $1M
  - New York State with its recapture worksheets, plus NYC tax, SDI and PFL
  - Washington: WA Cares and PFML
  - Texas
- **China, current year:**
  - 社保 and 公积金 bases and rates for 北京, 上海, 深圳 and 杭州, with the base set from salary plus bonus / 12
  - 综合所得 annual IIT and 专项附加扣除
  - 年终奖 under 公告2023年第30号, computed both ways, with the lower method used
  - Listed equity under 公告2023年第25号; unlisted equity treated as wages
- **Not modeled:** the move year, F-1 OPT nonresident status, other itemized deductions, and sign-on bonuses. The result says so.

## Layout
- `src/core/` is the platform-free core. It is plain TypeScript with no DOM or framework imports, so a WeChat mini program built with Taro, or any other shell, can import it as is.
  - `engine/`: the US and China tax engines, the comparison and share-link encoding
  - `data/`: dated research JSON with a source, quote and dates for every number, plus the thin `.ts` files that reshape it
  - `i18n/`: one message file per locale, `zh.ts`, `en.ts`, `fr.ts` and `es.ts`, and the locale helpers
  - `format.ts`: money and number formatting per locale
  - `tokens.ts`: design tokens, all taken from Radix Colors, with a WCAG contrast test
  - `config.ts`: every account ID and URL, placeholders only
- `src/components`, `src/views`, `src/pages` and `src/layouts`: the Astro web shell.
- `research/*.md`: notes on how the numbers were found and checked.

## Tests
```
npm test
npm run test:e2e
```
- Unit tests: expected values come from IRS Rev. Proc. 2025-32, FTB Tax News October 2026, NY IT-2105-I 2026 and Chinese tax bureau worked examples, plus values captured from paycheckcity.com and shebao.org on 2026-12-08. `tests/unit/freshness.test.ts` fails when a table expires, and `tests/unit/tokens.test.ts` checks color contrast.
- `npm run test:e2e` builds the site and runs the Playwright tests in desktop Chrome and on a Pixel 7 viewport.

## Data updates
`.github/workflows/update-data.yml` runs every Tuesday. It refreshes the exchange rate from Federal Reserve H.10 with `scripts/update-fx.mjs`, runs the engine tests and commits a new rate. A last step checks that tax tables and contribution bases are current; a red run means one has expired, but the rate still updates.

## Develop
```
npm install
npm run dev
npm run deploy
npm run og
```

Not tax advice. MIT licensed.
