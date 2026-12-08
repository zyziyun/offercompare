# US tax year 2026 research notes

Retrieved 2026-12-08. Companion to `us_2026.json`. Every number in the JSON has a source URL and a quote.

## Year fallbacks and items I could not fully verify

1. **SSA pages blocked.** ssa.gov returned HTTP 403 to every automated fetch (cbb.html, cbbdet.html, colafacts2026.pdf). The wage base of $184,500 and the 6.2% rate are taken from IRS Publication 15 (2026), which is also primary. The $11,439.00 maximum is my calculation (184,500 x 0.062). Search snippets of ssa.gov/oact/COLA/cbb.html show the same $184,500 and $11,439.00, but I could not fetch that page myself.
2. **CA exemption credit phaseout uses 2025 numbers.** FTB published the 2026 brackets, standard deductions and exemption credit amounts in Tax News (October 2026) and says the "complete 2026 tax rates and exemption amounts will be available on FTB's website in late December". The 2026 AGI thresholds for the exemption credit phaseout are not out yet. The JSON uses the 2025 values (single $252,203, MFJ $504,411; $6 per $2,500 step, or per $1,250 for MFS) and marks them `FALLBACK`. For 2026 the thresholds will be indexed by roughly the CCPI of 3.4%.
3. **CA Behavioral Health Services Tax (formerly MHST)** comes from the 2025 Form 540 booklet, line 62. The rule is statutory: 1% of taxable income over $1,000,000, with the same threshold for every filing status. It is not indexed. The 2026 booklet is not published yet.
4. **NY 2026 rates come from IT-2105-I (2026).** These are the 2026 estimated tax instructions. The 2026 IT-201 instructions do not exist yet: `tax.ny.gov/pdf/2026/inc/it201i_2026.pdf` returns 404. IT-2105-I is official and has the full 2026 rate tables, the 2026 standard deductions and all 2026 tax computation (recapture) worksheets, so it is the right source until the IT-201 instructions come out. 2026 rates are lower than 2025 in the middle brackets: 5.50 becomes 5.40 and 6.00 becomes 5.90.
5. **NY tax tables vs rate schedule.** On the actual IT-201, filers with NYAGI of $107,650 or less and taxable income under $65,000 look up their tax in the NYS Tax Table. That table uses $50 bands and gives results within a few dollars of the rate schedule. The same applies to NYC taxable income under $65,000. A calculator that uses the rate schedule will be off by a few dollars for low incomes, which is acceptable. Source: IT-201-I 2025, line 39: "find your New York State tax using the 2025 New York State Tax Table ... or if line 38 is $65,000 or more, use the New York State tax rate schedule".
6. **NY published base amounts are rounded to whole dollars.** For example, the single bracket at $215,400 lists 12,141 while the exact value is 12,140.35. To match DTF output, use the published base plus the marginal rate. The JSON includes `publishedBaseAmounts`.
7. **WA Cares 0.58%.** The wacaresfund.wa.gov employer page gives 0.58% but does not mention a year. The paidleave.wa.gov roles page, which shows 2026 PFML figures, says the same: "The WA Cares premium rate is 0.58 percent ... there is no Social Security cap". Employees with an approved exemption pay nothing.
8. **WA PFML employee share is a maximum.** Employers may pay part or all of the employee share. The 2026 employee share is 71.43% of 1.13%, which is 0.807159%. ESD has announced 2027 at 1.2% with a 70.7% employee share. That is not used here.
9. **CA SDI for 2027 is 1.4%.** This is listed on the same EDD page. Not used here.
10. **Texas has no employee state payroll tax.** Texas Workforce Commission says unemployment tax is not deducted from wages. twc.texas.gov is outside your domain list, but TWC is the official agency for this tax. The Comptroller's Field Guide only covers income tax.
11. **Whether state payroll contributions are deductible for federal itemizing.** The source is the **2025** Schedule A instructions; the 2026 version is not final.
    - CA SDI, which also funds CA PFL, and the NY Nonoccupational Disability Benefit Fund (NY DBL) are named explicitly as state income taxes on line 5a.
    - "Mandatory contributions to state family leave programs, such as ... California Paid Family Leave" is also listed. NY PFL is very likely covered by that line, but it is not named.
    - WA PFML and WA Cares are **not named**. Treat them as non-deductible or unverified.
    - Whatever is included counts toward the SALT cap.
12. **SALT cap.** The figures come from the statute (Public Law 119-21 sec. 70120, which creates IRC 164(b)(7), on govinfo.gov) and IRS Pub 505 (2026). The 30% rate comes from the statute and from the line 7 of the 2025 Schedule A worksheet ("Multiply line 6 by 30% (0.30)").
    - The **MAGI threshold is the same $505,000 for single and MFJ**. Only MFS is halved.
    - Formula: `cap = max(10000, 40400 - 0.30*max(0, MAGI-505000))`, and the deduction is `min(cap, SALT)`.
    - MFS uses half the limit and half the threshold. The 2025 worksheet halves the line 9 result for MFS, which gives a $5,000 floor.
    - MAGI is AGI plus the exclusions under sections 911, 931 and 933.
    - The cap reaches the $10,000 floor at MAGI of $606,333.33 (my calculation).
13. **Additional Medicare.** Liability is based on combined Medicare wages on the joint return above $250,000 for MFJ. The employer withholds 0.9% only on an individual's wages above $200,000. For a two-earner MFJ couple, the offer calculator should compute liability on combined wages, not on withholding.

## NY recapture worksheets (2026, exact per IT-2105-I 2026 pages 3 to 5)

Source: https://www.tax.ny.gov/pdf/2026/inc/it2105i_2026.pdf. The IT-201 instructions use the same structure under "Tax computation – New York AGI of more than $107,650" (2025 version: https://www.tax.ny.gov/pdf/2025/inc/it201i_2025.pdf).

Definitions:
- **NYAGI** = NY adjusted gross income.
- **TI** = NY taxable income, which is NYAGI minus the standard or itemized deduction minus dependent exemptions of $1,000 each.
- **table(TI)** = tax from the regular 2026 rate table on page 10.

Ranges: "more than X but not more than Y" means (X, Y]. "or less" means inclusive.

**Gate:** if NYAGI is $107,650 or less, then tax = table(TI). Otherwise pick the worksheet by filing status, NYAGI and TI as below.

### Type A worksheets (WS1 MFJ, WS7 single): taxable income in or below the bracket that contains $107,650

- WS1 (MFJ): NYAGI over 107,650 but not over 25,000,000, and TI is 161,550 or less. Flat rate R = 5.40% (0.0540).
- WS7 (single/MFS): NYAGI over 107,650 but not over 25,000,000, and TI is 215,400 or less. Flat rate R = 5.90% (0.0590).

Lines:
```
1. NYAGI
2. TI
3. TI * R          (STOP: if NYAGI >= 157,650, tax = line 3)
4. table(TI)
5. line 3 - line 4
6. NYAGI - 107,650
7. round(line 6 / 50,000, 4 decimals)
8. line 5 * line 7
9. tax = line 4 + line 8
```
In effect, the benefit of the lower brackets phases out linearly over $107,650 to $157,650 of NYAGI. At $157,650 or more, all of TI is taxed at the flat rate R.

### Type B worksheets: higher brackets

Lines:
```
1. NYAGI
2. TI
3. table(TI)
4. Recapture Base (RB)
5. Incremental Benefit (IB)
6. NYAGI - L
7. min(line 6, 50,000)
8. round(line 7 / 50,000, 4 decimals)
9. IB * line 8
10. tax = table(TI) + RB + line 9
```

MFJ:

| WS | NYAGI range | TI range | L | RB | IB |
|---|---|---|---|---|---|
| 2 | over 161,550, not over 25,000,000 | over 161,550, not over 323,200 | 161,550 | 333 | 807 |
| 3 | over 323,200, not over 25,000,000 | over 323,200, not over 2,155,350 | 323,200 | 1,140 | 3,071 |
| 4 | over 2,155,350, not over 25,000,000 | over 2,155,350, not over 5,000,000 | 2,155,350 | 4,211 | 60,350 |
| 5 | over 5,000,000, not over 25,000,000 | over 5,000,000 | 5,000,000 | 64,561 | 32,500 |
| 6 | over 25,000,000 | any | n/a | tax = TI x 10.9% (0.109) | |

Single and MFS:

| WS | NYAGI range | TI range | L | RB | IB |
|---|---|---|---|---|---|
| 8 | over 215,400, not over 25,000,000 | over 215,400, not over 1,077,550 | 215,400 | 567 | 2,047 |
| 9 | over 1,077,550, not over 25,000,000 | over 1,077,550, not over 5,000,000 | 1,077,550 | 2,614 | 30,172 |
| 10 | over 5,000,000, not over 25,000,000 | over 5,000,000 | 5,000,000 | 32,786 | 32,500 |
| 11 | over 25,000,000 | any | n/a | tax = TI x 10.9% (0.109) | |

Head of household (WS12 to WS16) is not captured. HoH was out of scope.

**Consistency check.** I verified that the RB and IB constants equal the flat-rate tax minus the table tax at each bracket edge. Each RB equals the previous worksheet's RB plus IB:
- MFJ: 161,550 x 0.054 = 8,723.70, minus 8,391 gives 333. Then 323,200 x 0.059 - 17,928 - 333 gives 807. Then 333 + 807 = 1,140.
- Single: 215,400 x 0.059 - 12,141 gives 567. Then 1,077,550 x 0.0685 - 71,198 - 567 gives 2,047. Then 567 + 2,047 = 2,614. Then 5,000,000 x 0.0965 - 449,714 - 2,614 gives 30,172, and 2,614 + 30,172 = 32,786.

When NYAGI is at least L + 50,000, all of TI is effectively taxed at the bracket's flat rate.

Edge cases:
- The worksheet is chosen by TI bracket. NYAGI is always at least TI, so the NYAGI condition is satisfied whenever the TI condition is.
- Example: MFJ with NYAGI 3,000,000 and TI 150,000 uses WS1 and hits the STOP, so tax = 150,000 x 0.054.
- The source has a typo in WS7: "skip lies 4 through 8".

NYC has **no** recapture. NYC tax is the NYC rate table applied to NYC taxable income, which for full-year residents equals NYS taxable income.

## Worked examples (for unit tests)

**Official, verbatim from the source:**

1. **IRS Rev. Proc. 2025-32 rate tables.** The published base amounts at the bracket edges serve as exact test vectors. Source: https://www.irs.gov/pub/irs-drop/rp-25-32.pdf
   - Single (Table 3): "Over $105,700 but not over $201,775 $17,966 plus 24% of the excess over $105,700". Test: tax(105,700) = 17,966, tax(201,775) = 41,024, tax(256,225) = 58,448, tax(640,600) = 192,979.25.
   - MFJ (Table 1): tax(211,400) = 35,932, tax(403,550) = 82,048, tax(512,450) = 116,896, tax(768,700) = 206,583.50.
   - My bracket arrays reproduce all of these exactly.
2. **FTB 2026 Schedule X and Y base amounts.** Source: https://www.ftb.ca.gov/about-ftb/newsroom/tax-news/2026/10.html
   - Single: tax(75,197) = 3,310.88, tax(384,109) = 32,039.70, tax(768,213) = 74,675.27.
   - MFJ: tax(150,394) = 6,621.76, tax(1,536,426) = 149,350.54.
   - My arrays reproduce every published base to the cent.
3. **NY PFL 2026 examples.** Source: https://paidfamilyleave.ny.gov/2026. Quote: "Employees earning $1,000 a week ($52,000 a year) will contribute about $4.32 from their gross wages each week ($1,000 x 0.432%)."
   - Annual cap test: wages of $95,348.76 or more give $411.91.
   - The page also says "Employees earning $519 a week ... will contribute about $2.24".
4. **NY IT-2105-I (2026) page 10 base amounts.**
   - Single: tax(80,650) = 4,191 and tax(215,400) = 12,141.
   - MFJ: tax(161,550) = 8,391 and tax(323,200) = 17,928.
   - NYC single: tax(50,000) = 1,813. NYC MFJ: tax(90,000) = 3,264.
   - These are rounded to whole dollars as published.
5. **SSA maximum.** 184,500 x 6.2% = $11,439.00. This is also stated on ssa.gov/oact/COLA/cbb.html, but that page was blocked to direct fetch, so it is verified via Pub 15 inputs.

**Derived by me from the official worksheets, not official examples. Use them as regression tests and recheck by hand:**

- **NY WS7, single, NYAGI 130,000, TI 122,000:**
  - line 3 = 7,198.00
  - line 4 = 4,191 + 0.059 x 41,350 = 6,630.65
  - line 5 = 567.35
  - line 7 = round(22,350 / 50,000, 4) = 0.4470
  - line 8 = 253.61
  - **tax = 6,884.26**
- **NY WS8, single, NYAGI 240,000, TI 232,000:**
  - table = 12,141 + 0.0685 x 16,600 = 13,278.10
  - line 8 = round(24,600 / 50,000, 4) = 0.4920
  - **tax = 13,278.10 + 567 + 2,047 x 0.492 = 14,852.22**
- **NY WS1, MFJ, NYAGI 140,000, TI 123,950:**
  - line 3 = 6,693.30
  - line 4 = 1,174 + 0.054 x 96,050 = 6,360.70
  - line 5 = 332.60
  - line 7 = 0.6470
  - **tax = 6,575.89**
- **NY WS2, MFJ, NYAGI 190,000, TI 173,950:**
  - table = 8,391 + 0.059 x 12,400 = 9,122.60
  - line 8 = 0.5690
  - **tax = 9,122.60 + 333 + 807 x 0.569 = 9,914.78**
- **Fully phased in, NY single, NYAGI 300,000, TI 292,000 (WS8):**
  - line 8 = 1.0000
  - tax = 12,141 + 0.0685 x 76,600 + 567 + 2,047 = **20,002.10**
  - This should be about 292,000 x 0.0685 = 20,002.00. The 0.10 difference comes from the rounded table base.
- **SALT:**
  - MAGI 555,000: cap = 40,400 - 0.3 x 50,000 = 25,400.
  - MAGI 700,000: cap = 10,000.
- **WA PFML:**
  - Wages 184,500 or more: employee max = 184,500 x 0.0113 x 0.7143 = **1,489.21**.
  - WA Cares on 200,000 = 1,160.00. It has no cap.
- **CA SDI:** on 300,000, it is 3,900.00. There is no cap.

## Sources used (all primary)

- IRS: IR-2025-103, Rev. Proc. 2025-32, Pub 15 (2026), Topic 560, IR-2025-111, Notice 2025-67, 401(k) limits page, Pub 505 (2026), Schedule A instructions (2025).
- Statute: Public Law 119-21 on govinfo.gov.
- FTB: Tax News October 2026 and the 2025 Form 540 booklet.
- EDD: contribution rates page.
- NY DTF: IT-2105-I (2026) and IT-201-I (2025).
- NY WCB: Disability Benefits Law page.
- paidfamilyleave.ny.gov/2026.
- paidleave.wa.gov: roles page and 2026 paycheck insert.
- wacaresfund.wa.gov: employers page.
- Texas: Comptroller Field Guide and TWC.
