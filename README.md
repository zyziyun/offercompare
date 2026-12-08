# offercompare: 回国还是留美

Compare a US job offer with a China job offer on one screen. It shows what you save in a year after tax, social insurance, rent and spending, and the exchange rate at which the two offers break even.

Live: https://huiguo-or-liumei.vercel.app, with English at `/en/`.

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
  - 社保 and 公积金 bases and rates for 北京, 上海, 深圳 and 杭州
  - 综合所得 annual IIT and 专项附加扣除
  - 年终奖 under 公告2023年第30号, computed both ways, with the lower method used
  - Listed equity under 公告2023年第25号; unlisted equity treated as wages
- **Not modeled:** the move year, F-1 OPT nonresident status, other itemized deductions, and sign-on bonuses. The result says so.

## Data
`research/us_2026.json` and `research/cn_2026.json` give every number with its official source URL, a short quote and its dates. `src/data/*.ts` only reshapes them for the engine.

## Tests
```
npm test
```
- 76 unit tests. Expected values come from IRS Rev. Proc. 2025-32, FTB Tax News October 2026, NY IT-2105-I 2026, and Chinese tax bureau worked examples.
- The suite also includes values captured from paycheckcity.com and shebao.org on 2026-12-08.

`npm run test:e2e` builds the site and runs the Playwright tests.

## Develop
```
npm install
npm run dev
npm run build && vercel --prod
```
Monetization and analytics settings live in `src/config/site.ts`, as placeholders.

Not tax advice. MIT licensed.
