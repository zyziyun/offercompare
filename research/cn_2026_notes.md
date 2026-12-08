# China payroll parameters 2026: notes

Researched 2026-12-08. Companion to `cn_2026.json`. Every number in the JSON carries a source object. This file lists what is solid, what is a fallback, what could not be verified, city quirks, and the official worked examples to use as unit tests.

## 1. Confidence summary

| Item | Beijing | Shanghai | Shenzhen | Hangzhou |
|---|---|---|---|---|
| SI base upper / lower | 36348 / 7270, official | 37731 / 7546, official | pension 27603 / 5521 official; medical 33633 / 6727 official; unemployment NOT verified | 25611 / 5122, official |
| Employee pension 8% | official | official FAQ | national, not quoted on a SZ page | official explainer |
| Employee medical | 2% + 3 yuan, official regulation | 2%, official 2026 notice | tier 1 2%, tier 2 0.5%, official decree | 2%, official city measure, quote via search snippet |
| Employee unemployment | 0.5%, 2026 extension notice not found | 0.5%, 2026 extension notice not found | 0.2%, 2026 extension notice not found | 0.5%, 2026 extension notice not found |
| Housing fund base | 36348 / 2540, official | 37731 / 2740, official | 48471 derived / 2520, rule official | 42151 / 2660, official |
| Housing fund rate | 5% to 12% | 5% to 7%, plus supplementary 1% to 5% | 5% to 12% | 5% to 12% |

## 2. Things I could not verify

1. **Unemployment insurance rate for 2026, all four cities.** The national reduced 1% rate (人社部发〔2024〕40号) and every provincial follow-up I found end on 2025-12-31: Beijing 京人社发〔2024〕15号, Shanghai 沪人社规〔2024〕25号, Guangdong 粤人社规〔2024〕16号, Zhejiang 浙人社发〔2024〕40号. I found no 2026 extension notice at national or provincial level. The 2026 national notice 人社部发〔2026〕39号 only covers job-retention refunds and subsidies, per secondary reports.
   - Indirect evidence that 1% continues: Beijing's 2026 base notice says an individual-status contributor at the 36348 cap pays 363.48 yuan a month for unemployment, which is exactly 1%. Shanghai, Shenzhen and Hangzhou 2026 secondary sources all still list the 2025 split.
   - Impact is small: at most 0.5% of the cap, about 180 yuan a month in Beijing or Shanghai. The JSON keeps the 2025 split and marks `confidence: medium`.
2. **Shenzhen unemployment base.** No official 2026 figure found. Secondary rule: own wage, floor is the Shenzhen minimum wage, cap is 3x last year's Shenzhen in-post average monthly wage. 2025-07 to 2026-06 was 2520 to 44265 per secondary sources. By the same rule 2026-07 onward would be 48471 cap, floor 2520 then 2700 from 2026-09-01. Marked unverified.
3. **Shenzhen housing fund cap 48471.** The official Q&A gives only the rule: 3x the 2025 citywide in-post average monthly wage. The statistics bureau gives 193881 yuan a year. 193881 / 12 = 16156.75. Rounded to 16157 then x3 = 48471, which matches every secondary source and matches how last year's 44265 = 14755 x 3 was built. Without rounding it would be 48470.25. Treat 48471 as derived.
4. **Shenzhen pension cap for 2026-01 to 2026-06.** 粤人社发〔2026〕24号 sets the H1 floor at 5510 but does not restate the H1 cap. 27549 is the 2025-07 cap from secondary sources; not re-verified against the 2025 Guangdong notice.
5. **Employer-side rates** are info only. Beijing 9.8% medical, Shanghai 16% / 9% / 0.5%, Shenzhen 16% + 1% local pension and 0.5% maternity, Hangzhou 9.5% medical: several of these quotes came through search snippets of official pages rather than a page I opened. Flagged `quote_verified_on_page: false`.
6. **Overseas-listed equity incentives.** 2023年第25号 just says 上市公司 by reference to four earlier documents. 财税〔2009〕5号, one of those four, says 上市公司（含境内、外上市公司，下同）, quoted from chinatax.gov.cn. I found no State Taxation Administration answer specifically confirming separate taxation for overseas-listed stock options; local 12366 answers say non-listed companies do not qualify. Practice widely treats overseas-listed RSUs and options as eligible, but this is not quoted from an official ruling here.
7. **Special additional deductions** are unchanged since 国发〔2023〕13号 as far as official sources show. Sites claiming a 2026 raise to 2500 / 3500 yuan cite a nonexistent 财税〔2026〕8号 and contradict each other; ignore them.
8. **Shenzhen 2027 medical base** has not been published yet. Medical runs on the calendar year, so any calculation for 2027-01 onward needs an update.
9. Hangzhou housing fund formal notice 杭公积金〔2026〕21号 is a PDF on an OSS host that did not load from here. Numbers come from the center's own Q&A page on gjj.hangzhou.gov.cn published 2026-07-28, which is official.

## 3. Fallbacks to prior year

None for bases or housing fund: all four cities have 2026 figures published. The only prior-year fallbacks are the unemployment rate splits in section 2 item 1, and the Shenzhen H1 pension cap in item 4.

## 4. City quirks

**Beijing**
- One base for all five insurances: 7270 to 36348 from 2026-07, social insurance year July to June.
- Employee medical = 2% of base **plus a fixed 3 yuan a month** for 大额医疗费用互助. Regulation article 38: 职工和退休人员个人按每月3元缴纳. The 3 yuan does not scale with base.
- Housing fund floor stayed at 2540, unchanged from 2025.

**Shanghai**
- One base 7546 to 37731 from 2026-07-01, through 2027-06-30. Arrears from the adjustment due by end of September 2026.
- Medical employer 9% is itself a temporary reduction, 沪医保规〔2026〕2号, valid 2026-03-01 to 2027-02-28; employee stays 2%.
- Housing fund rate is **5% to 7% only**, much lower than other cities. On top of that, **补充住房公积金** 1% to 5% each side, voluntary at employer level, same base. Official monthly caps: basic at 7% is 5282 total, so 2641 per side; supplementary at 5% is 3774 total, so 1887 per side. Housing fund contributions are tax-deductible within national limits; not researched here.

**Shenzhen**
- Three different base regimes:
  - Pension follows the Guangdong province-wide base and the July social insurance year: 5521 to 27603 from 2026-07-01. H1 2026 floor 5510.
  - Medical and maternity follow a Shenzhen base on the **calendar year**: 6727 to 33633 for 2026-01-01 to 2026-12-31, set as 60% and 300% of the Shenzhen all-employee average wage from two years earlier.
  - Unemployment follows a Shenzhen wage rule, not verified.
- Medical tiers, decree 358 article 8:
  - 一档: 8% total, employer 6%, employee 2%. Required for Shenzhen hukou.
  - 二档: 2% total, employer 1.5%, employee 0.5%. Only available to non-hukou employees.
  - Employer tier 1 went back from 5% to 6% on 2026-01-01.
- Housing fund employees may choose a higher personal rate than the employer's, up to 12%. New hires from 2026-09-01 have a 2700 floor because the minimum wage rose.
- Because the pension cap 27603 is far below the medical cap 33633 and the housing fund cap 48471, a high earner in Shenzhen pays pension on a much smaller base than in Beijing or Shanghai.

**Hangzhou**
- Zhejiang runs social insurance on the **calendar year**. The 2026 base 5122 to 25611 was published 2026-10-08 and applies to all of 2026. The floor rule changed back to 60% of last year's wage from 2026-01-01. All five insurances share one base.
- Hangzhou's own medical measure 杭政函〔2025〕88号: employer 9.5% including 0.6% maternity, employee 2%.
- Housing fund: 2660 floor for the urban districts, 2430 for 桐庐、淳安、建德. One rate per employer. Monthly amount is rounded to the yuan: 元以下四舍五入.

## 5. National IIT, confirmed

- **Annual comprehensive income table**: 36000 / 3% / 0; 144000 / 10% / 2520; 300000 / 20% / 16920; 420000 / 25% / 31920; 660000 / 30% / 52920; 960000 / 35% / 85920; above / 45% / 181920. From the 预扣率表一 attachment of 国家税务总局公告2018年第61号 on shanghai.chinatax.gov.cn; same brackets as the law's table one.
- **Monthly converted table** for the bonus: 3000 / 3% / 0; 12000 / 10% / 210; 25000 / 20% / 1410; 35000 / 25% / 2660; 55000 / 30% / 4410; 80000 / 35% / 7160; above / 45% / 15160. Attachment to 财税〔2018〕164号 and 2023年第30号.
- **Bonus, 2023年第30号**: bonus ÷ 12 to find the rate, then 应纳税额＝全年一次性奖金收入×适用税率－速算扣除数. The quick deduction is subtracted only once, which is what creates the known cliff points, for example 36000 vs 36001. Optional to merge instead. 本公告执行至2027年12月31日。
- **Listed equity incentive, 2023年第25号**: 不并入当年综合所得，全额单独适用综合所得税率表. Full amount against the **annual** table, no ÷12. Multiple grants in one year are merged and prior tax subtracted. Valid to 2027-12-31. Exact scope wording is stored in the JSON field `scope_exact_wording_2023_25`.
- **Special additional deductions** per month: child education 2000 per child; infant care under 3: 2000 per child; elderly support 3000 for an only child, otherwise shared with at most 1500 each; rent 1500 in all four cities as municipalities, a provincial capital, or a planned-separately city; else 1100 or 800; first-home mortgage interest 1000, max 240 months, cannot combine with rent; continuing education 400 a month for a degree, max 48 months, or 3600 in the year a vocational certificate is obtained.

## 6. Official worked examples for unit tests

All from tax bureau sites. Older examples use the then-current deduction amounts, but each one states its deductions explicitly, so the arithmetic still tests the current formulas.

**E1. Bonus, separate is better.** Guangdong tax 12366 live-session slides, 2022-01-26.
URL: https://guangdong.chinatax.gov.cn/gdsw/gzsw_kcxz/2022-01/27/26f09effba1641e0bc1db0c7f47e7462/files/638d458e3add4eedbf8f6d9848582e4a.pdf
- 老李: salary 200000, bonus 24000, deductions 44000.
- Separate: bonus `24000×3%=720`; salary `（200000-60000-44000）×10%-2520=7080`; total 7800.
- Combined: `（200000+24000-60000-44000）×10%-2520=9480`. Quote: 两种方式下，税额相差1680元.

**E2. Bonus, combined is better.** Same deck.
- 小张: salary 120000, bonus 60000, deductions 40000.
- Separate: `60000×10%-210=5790` + `（120000-60000-40000）×3%=600` = 6390.
- Combined: 80000 × 10% − 2520 = 5480. The slide prints the expression without the outer parentheses. Quote: 两种方式下，税额相差910元.

**E3. Listed stock options, two exercises in one year.** Guangzhou tax bureau, 股权激励个人所得税政策讲解, 2019-06.
URL: https://guangdong.chinatax.gov.cn/gdsw/gzsw_kcxz/2019-06/19/a4fcd739883948158c4e839c58187f34/files/eee88c024aca486b96f1e7aed3d3feb0.pdf
- 张某 first exercise: （11-1）×60000=600000, tax `600000ⅹ30%-52920=127080`.
- Second exercise: 40000 more shares, cumulative 1000000, `1000000ⅹ45%-181920=268080`.
- Second payment: 本次应纳税额=268080-127080=141000.
- Same deck, 宋某 single exercise: `180000 ×20%-16920=19080`.

**E4. Restricted stock taxable income.** Same deck. 周某: `（4+7）/2×30000-1×50000×（30000/50000）=135000`. The deck stops at taxable income. Tax under the annual table would be 135000 × 10% − 2520 = 10980; that last step is my own calculation.

**E5. Annual reconciliation, two employers.** 国家税务总局中山市税务局, 年度汇算政策与系统操作解析, 2020-04, 例6.
URL: https://guangdong.chinatax.gov.cn/gdsw/zssw_nsrwkt_sphg_zbsp/2020-04/29/46014caf5b874a7e847f06bd220185a6/files/64bc11fd8ab943ebb0153b7dfba8c81d.pdf
- Employer A 10000 a month, employer B 8000 a month, no other deductions.
- A withheld `（10000*12-5000*12）*10%-2520=3480`; B withheld `（8000*12-5000*12）*3%=1080`.
- Annual tax `【（10000+8000）*12-5000*12】*20%-16920=14280`; owed 年度汇算应补税额：14280-3480- 1080 =9720元.
- Useful for testing that the 60000 basic deduction is applied once per person, not once per employer.

**E6. Annual reconciliation, deduction missed during withholding.** Same deck, 例2.
- Salary 10000 a month, 三险一金 2000 a month, child education 2000 a month not claimed at withholding.
- Withheld `（10000*12-5000*12-2000*12）*3%=1080`; annual `…-2000*12）*3%=360`; refund 720.

## 7. Source hygiene

- Every value in the JSON comes from a gov.cn, chinatax.gov.cn or city or provincial government domain, except where a field explicitly says secondary, derived or unverified.
- Blogs, bendibao, shebao.org and news reposts were used only to locate the official pages.
- `quote_verified_on_page: false` means the number is on an official page but the Chinese quote was taken from a search snippet or a summarizing fetch, not read character by character. Re-check those before publishing quotes in the UI.
