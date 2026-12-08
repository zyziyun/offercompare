import { describe, it, expect } from 'vitest';
import { cnCompute, cnSocial, cnHousingFund } from '../../src/core/engine/cn';
import { CN_TABLES, CITIES } from '../../src/core/data/cn';

// Captured from shebao.org/gongzi on 2026-12-08: monthly salary 40,000, bonus 120,000,
// housing fund 12% each side, rent deduction 1,500 a month. test_report.md in the product records lists the inputs and values.
const input = {
  monthlySalary: 40_000, bonus: 120_000, equity: 0, equityListed: true,
  socialBase: 'salary' as const, hfBase: 'salary' as const, hfRate: 0.12, hfSupplementalRate: 0,
  specialDeductions: 18_000,
};
const pct = (a: number, b: number) => Math.abs(a - b) / b;

describe('shebao.org, Beijing', () => {
  const r = cnCompute(CITIES.bj, CN_TABLES, input);
  it('monthly social insurance 3,819.54 and housing fund 4,361.76 match to the cent', () => {
    expect(r.social.total / 12).toBeCloseTo(3_819.54, 2);
    expect(r.housingFund.employee / 12).toBeCloseTo(4_361.76, 2);
  });
  it('bonus tax: separate 11,790, and separate is the better method', () => {
    expect(r.iit.bonus).toBeCloseTo(11_790, 2);
    expect(r.iit.bonusMethod).toBe('separate');
  });
  it('the bonus method saves 18,401.22, as shebao.org shows', () => {
    expect(r.iit.ifCombined - r.iit.ifSeparate).toBeCloseTo(18_401.22, 1);
  });
  it('annual after-tax income 445,998.30', () => {
    expect(r.netCash).toBeCloseTo(445_998.3, 1);
    expect(pct(r.netCash, 445_998.3)).toBeLessThan(0.01);
  });
});

describe('shebao.org, other cities, monthly contributions', () => {
  it('Shanghai social insurance 3,961.76 on the 37,731 cap', () => {
    expect(cnSocial(CITIES.sh, { monthlySalary: 40_000, socialBase: 'salary' }).total / 12).toBeCloseTo(3_961.76, 2);
  });
  it('Shanghai housing fund 4,528 at 12%: we get it as 7% basic plus 5% supplementary', () => {
    const h = cnHousingFund(CITIES.sh, { monthlySalary: 40_000, hfBase: 'salary', hfRate: 0.07, hfSupplementalRate: 0.05 });
    expect(h.employee / 12).toBeCloseTo(4_527.72, 2);
  });
  it('Hangzhou social insurance 2,689.16 on the 25,611 cap', () => {
    expect(cnSocial(CITIES.hz, { monthlySalary: 40_000, socialBase: 'salary' }).total / 12).toBeCloseTo(2_689.16, 2);
  });
  it('Hangzhou housing fund: shebao.org still caps at 38,390; the 2026-07 official cap is 42,151, so 40,000 is not capped', () => {
    const h = cnHousingFund(CITIES.hz, { monthlySalary: 40_000, hfBase: 'salary', hfRate: 0.12, hfSupplementalRate: 0 });
    expect(h.employee / 12).toBeCloseTo(4_800, 2);
  });
  it('Shenzhen housing fund 4,800 at 12% on 40,000 matches', () => {
    const h = cnHousingFund(CITIES.sz, { monthlySalary: 40_000, hfBase: 'salary', hfRate: 0.12, hfSupplementalRate: 0 });
    expect(h.employee / 12).toBeCloseTo(4_800, 2);
  });
  it('Shenzhen pension 2,208.24 on the 27,603 cap; shebao.org marks its medical and unemployment rows unverified', () => {
    expect(cnSocial(CITIES.sz, { monthlySalary: 40_000, socialBase: 'salary' }).pension / 12).toBeCloseTo(2_208.24, 2);
  });
});
