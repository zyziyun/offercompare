import { describe, it, expect } from 'vitest';
import { progressiveTax } from '../../src/core/engine/brackets';
import { nyTax, nyTableTax, usCompute, payrollAmount } from '../../src/core/engine/us';
import { FED, STATES, LOCALS } from '../../src/core/data/us';

// Each expected value below is quoted from an official publication. See research/us_2026_notes.md and src/core/data/us_2026.json.
const within = (got: number, want: number, tol = 0.01) => expect(Math.abs(got - want)).toBeLessThanOrEqual(tol);

describe('federal brackets, Rev. Proc. 2025-32 tables 1 and 3', () => {
  it.each([
    [105_700, 17_966],
    [201_775, 41_024],
    [256_225, 58_448],
    [640_600, 192_979.25],
  ])('single tax(%d) = %d', (ti, want) => within(progressiveTax(ti, FED.brackets.single), want));
  it.each([
    [211_400, 35_932],
    [403_550, 82_048],
    [512_450, 116_896],
    [768_700, 206_583.5],
  ])('MFJ tax(%d) = %d', (ti, want) => within(progressiveTax(ti, FED.brackets.mfj), want));
  it('standard deduction 2026', () => {
    expect(FED.standardDeduction).toEqual({ single: 16_100, mfj: 32_200 });
  });
});

describe('FICA, IRS Pub 15 (2026)', () => {
  it('Social Security stops at the $184,500 wage base: max $11,439', () => {
    const r = usCompute(FED, STATES.TX, null, { filing: 'single', base: 300_000, bonus: 0, rsu: 0, k401: 0, k401Match: 0, pretaxHealth: 0 });
    within(r.socialSecurity, 11_439);
  });
  it('Additional Medicare 0.9% above $200k single', () => {
    const r = usCompute(FED, STATES.TX, null, { filing: 'single', base: 300_000, bonus: 0, rsu: 0, k401: 0, k401Match: 0, pretaxHealth: 0 });
    within(r.medicare, 300_000 * 0.0145 + 100_000 * 0.009);
  });
  it('Additional Medicare threshold is $250k for MFJ', () => {
    const r = usCompute(FED, STATES.TX, null, { filing: 'mfj', base: 300_000, bonus: 0, rsu: 0, k401: 0, k401Match: 0, pretaxHealth: 0 });
    within(r.medicare, 300_000 * 0.0145 + 50_000 * 0.009);
  });
  it('401(k) does not reduce FICA wages, Section 125 does', () => {
    const r = usCompute(FED, STATES.TX, null, { filing: 'single', base: 100_000, bonus: 0, rsu: 0, k401: 20_000, k401Match: 0, pretaxHealth: 5_000 });
    within(r.socialSecurity, 95_000 * 0.062);
  });
  it('401(k) deferral is capped at $24,500', () => {
    const r = usCompute(FED, STATES.TX, null, { filing: 'single', base: 200_000, bonus: 0, rsu: 0, k401: 40_000, k401Match: 0, pretaxHealth: 0 });
    expect(r.k401).toBe(24_500);
  });
});

describe('California 2026, FTB Tax News October 2026', () => {
  it.each([
    [75_197, 3_310.88],
    [384_109, 32_039.7],
    [768_213, 74_675.27],
  ])('single schedule X tax(%d) = %d', (ti, want) => within(progressiveTax(ti, STATES.CA.brackets!.single), want, 0.02));
  it.each([
    [150_394, 6_621.76],
    [1_536_426, 149_350.54],
  ])('MFJ schedule Y tax(%d) = %d', (ti, want) => within(progressiveTax(ti, STATES.CA.brackets!.mfj), want, 0.02));
  it('SDI is 1.3% with no wage cap: $3,900 on $300,000', () => {
    within(payrollAmount(STATES.CA.payroll[0], 300_000), 3_900);
  });
  it('exemption credit phases out $6 per $2,500 over the AGI threshold', () => {
    // AGI 100,000: full $158 credit. Taxable = 100,000 - 5,900.
    const r = usCompute(FED, STATES.CA, null, { filing: 'single', base: 100_000, bonus: 0, rsu: 0, k401: 0, k401Match: 0, pretaxHealth: 0 });
    within(r.state, progressiveTax(94_100, STATES.CA.brackets!.single) - 158);
    // AGI 300,000: 47,797 over, 20 steps, credit 158 - 120 = 38.
    const r2 = usCompute(FED, STATES.CA, null, { filing: 'single', base: 300_000, bonus: 0, rsu: 0, k401: 0, k401Match: 0, pretaxHealth: 0 });
    within(r2.state, progressiveTax(294_100, STATES.CA.brackets!.single) - 38);
  });
  it('Behavioral Health Services Tax adds 1% over $1M taxable', () => {
    const r = usCompute(FED, STATES.CA, null, { filing: 'single', base: 1_205_900, bonus: 0, rsu: 0, k401: 0, k401Match: 0, pretaxHealth: 0 });
    within(r.state, progressiveTax(1_200_000, STATES.CA.brackets!.single) + 2_000);
  });
});

describe('New York 2026, IT-2105-I page 10 and worksheets', () => {
  it.each([
    [80_650, 4_191],
    [215_400, 12_141],
  ])('single table tax(%d) = %d, published bases are whole dollars', (ti, want) => within(nyTableTax(ti, STATES.NY.brackets!.single, STATES.NY.tableBases!.single), want, 0.5));
  it.each([
    [161_550, 8_391],
    [323_200, 17_928],
  ])('MFJ table tax(%d) = %d', (ti, want) => within(nyTableTax(ti, STATES.NY.brackets!.mfj, STATES.NY.tableBases!.mfj), want, 0.5));
  it('NYC single tax(50,000) = 1,813 and MFJ tax(90,000) = 3,264, rounded as published', () => {
    within(progressiveTax(50_000, LOCALS.NYC.brackets.single), 1_813, 0.5);
    within(progressiveTax(90_000, LOCALS.NYC.brackets.mfj), 3_264, 0.5);
  });
  const ny = (ti: number, agi: number, f: 'single' | 'mfj') =>
    nyTax(ti, agi, STATES.NY.brackets![f], STATES.NY.nyRecapture![f], STATES.NY.tableBases![f]);
  // Hand-computed line by line from the worksheets in research/us_2026_notes.md.
  it('worksheet 7, single, NYAGI 130,000, TI 122,000 = 6,884.26', () => within(ny(122_000, 130_000, 'single'), 6_884.26));
  it('worksheet 8, single, NYAGI 240,000, TI 232,000 = 14,852.22', () => within(ny(232_000, 240_000, 'single'), 14_852.22));
  it('worksheet 1, MFJ, NYAGI 140,000, TI 123,950 = 6,575.89', () => within(ny(123_950, 140_000, 'mfj'), 6_575.89));
  it('worksheet 2, MFJ, NYAGI 190,000, TI 173,950 = 9,914.78', () => within(ny(173_950, 190_000, 'mfj'), 9_914.78));
  it('fully phased in: single NYAGI 300,000 taxes all TI near the flat 6.85%', () => within(ny(292_000, 300_000, 'single'), 20_002.1));
  it('worksheet 7 stop rule: NYAGI 157,650 or more means flat 5.9%', () => within(ny(150_000, 200_000, 'single'), 150_000 * 0.059));
  it('no recapture at NYAGI 107,650 or less', () => within(ny(99_650, 107_650, 'single'), nyTableTax(99_650, STATES.NY.brackets!.single, STATES.NY.tableBases!.single)));
  it('PFL: $1,000 a week contributes $4.32 a week, capped at $411.91 a year', () => {
    within(payrollAmount(STATES.NY.payroll[1], 52_000) / 52, 4.32);
    within(payrollAmount(STATES.NY.payroll[1], 300_000), 411.91);
  });
  it('SDI is capped at $0.60 a week', () => within(payrollAmount(STATES.NY.payroll[0], 300_000), 31.2));
});

describe('Washington and Texas', () => {
  it('WA PFML employee max on the $184,500 cap = 1,489.21', () => within(payrollAmount(STATES.WA.payroll[1], 300_000), 1_489.21, 0.02));
  it('WA Cares 0.58% with no cap: 1,160 on 200,000', () => within(payrollAmount(STATES.WA.payroll[0], 200_000), 1_160));
  it('no state income tax in WA or TX', () => {
    for (const st of [STATES.WA, STATES.TX]) {
      const r = usCompute(FED, st, null, { filing: 'single', base: 200_000, bonus: 0, rsu: 0, k401: 0, k401Match: 0, pretaxHealth: 0 });
      expect(r.state).toBe(0);
    }
  });
});

describe('SALT cap, IRC 164(b)(7)', () => {
  it('itemizes when CA tax beats the standard deduction, capped at $40,400', () => {
    const r = usCompute(FED, STATES.CA, null, { filing: 'single', base: 400_000, bonus: 0, rsu: 0, k401: 0, k401Match: 0, pretaxHealth: 0 });
    expect(r.federalDeduction.type).toBe('itemized');
    within(r.federalDeduction.amount, Math.min(40_400, r.state + 400_000 * 0.013));
  });
  it('cap drops 30% of MAGI over $505,000: 25,400 at 555,000', () => {
    const r = usCompute(FED, STATES.CA, null, { filing: 'single', base: 555_000, bonus: 0, rsu: 0, k401: 0, k401Match: 0, pretaxHealth: 0 });
    within(r.federalDeduction.amount, 25_400);
  });
  it('cap floors at $10,000, so the standard deduction wins at 700,000', () => {
    const r = usCompute(FED, STATES.CA, null, { filing: 'single', base: 700_000, bonus: 0, rsu: 0, k401: 0, k401Match: 0, pretaxHealth: 0 });
    expect(r.federalDeduction).toMatchObject({ type: 'standard', amount: 16_100, saltCapped: true });
  });
  it('Texas always uses the standard deduction', () => {
    const r = usCompute(FED, STATES.TX, null, { filing: 'single', base: 400_000, bonus: 0, rsu: 0, k401: 0, k401Match: 0, pretaxHealth: 0 });
    expect(r.federalDeduction.type).toBe('standard');
  });
});

describe('RSU and bonus are wages', () => {
  it('splitting pay between base, bonus and RSU does not change US tax', () => {
    const a = usCompute(FED, STATES.CA, null, { filing: 'single', base: 300_000, bonus: 0, rsu: 0, k401: 24_500, k401Match: 0, pretaxHealth: 0 });
    const b = usCompute(FED, STATES.CA, null, { filing: 'single', base: 180_000, bonus: 30_000, rsu: 90_000, k401: 24_500, k401Match: 0, pretaxHealth: 0 });
    expect(b.netCash).toBeCloseTo(a.netCash, 6);
  });
});
