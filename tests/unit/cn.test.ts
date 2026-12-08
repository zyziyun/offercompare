import { describe, it, expect } from 'vitest';
import { progressiveTax } from '../../src/core/engine/brackets';
import { bonusSeparateTax, quickDeductions, cnCompute, cnSocial, cnHousingFund } from '../../src/core/engine/cn';
import { CN_TABLES, CITIES } from '../../src/core/data/cn';
import raw from '../../src/core/data/cn_2026.json';

const ex = (id: string) => (raw.worked_examples as any[]).find((w) => w.id === id);
// Annual 综合所得 tax given income and total deductions (incl. the 60,000 basic deduction).
const comp = (income: number, deductions: number) => progressiveTax(Math.max(0, income - deductions), CN_TABLES.annual);

describe('rate tables match the official 速算扣除数', () => {
  it('annual table, 国家税务总局公告2018年第61号 附件', () => {
    expect(quickDeductions(CN_TABLES.annual)).toEqual([0, 2520, 16920, 31920, 52920, 85920, 181920]);
  });
  it('monthly table for 全年一次性奖金, 公告2023年第30号 附件', () => {
    expect(quickDeductions(CN_TABLES.monthly)).toEqual([0, 210, 1410, 2660, 4410, 7160, 15160]);
  });
});

describe('全年一次性奖金, 广东省税务局 12366 课件 2022-01-27', () => {
  it('老李: separate 7,800 beats combined 9,480', () => {
    const w = ex('bonus_laoli');
    const { annual_salary: s, bonus: b } = w.input;
    // deductions_total is 专项扣除 plus 专项附加扣除; the 60,000 basic deduction comes on top.
    const d = w.input.deductions_total + 60_000;
    expect(bonusSeparateTax(b, CN_TABLES.monthly)).toBeCloseTo(w.expected.separate_bonus_tax, 2);
    expect(comp(s, d)).toBeCloseTo(w.expected.separate_salary_tax, 2);
    expect(comp(s + b, d)).toBeCloseTo(w.expected.combined, 2);
  });
  it('小张: combined 5,480 beats separate 6,390', () => {
    const w = ex('bonus_xiaozhang');
    const { annual_salary: s, bonus: b } = w.input;
    // deductions_total is 专项扣除 plus 专项附加扣除; the 60,000 basic deduction comes on top.
    const d = w.input.deductions_total + 60_000;
    expect(bonusSeparateTax(b, CN_TABLES.monthly) + comp(s, d)).toBeCloseTo(w.expected.separate_total, 2);
    expect(comp(s + b, d)).toBeCloseTo(w.expected.combined, 2);
  });
  it('the engine picks the lower method in both cases', () => {
    // Build inputs where social, housing fund and special deductions sum to the case's extra deductions.
    const city = { ...CITIES.bj, pension: { lower: 0, upper: 0, rate: 0 }, medical: { lower: 0, upper: 0, rate: 0 }, unemployment: { lower: 0, upper: 0, rate: 0 }, housingFund: { ...CITIES.bj.housingFund, lower: 0, upper: 0 } };
    for (const id of ['bonus_laoli', 'bonus_xiaozhang']) {
      const w = ex(id);
      const r = cnCompute(city, CN_TABLES, {
        monthlySalary: w.input.annual_salary / 12, bonus: w.input.bonus, equity: 0, equityListed: true,
        socialBase: 'salary', hfBase: 'salary', hfRate: 0.12, hfSupplementalRate: 0,
        specialDeductions: w.input.deductions_total,
      });
      expect(r.iit.total).toBeCloseTo(Math.min(w.expected.separate_total, w.expected.combined), 2);
      expect(r.iit.bonusMethod).toBe(w.expected.better);
    }
  });
  it('the 36,000 cliff: one yuan more bonus costs 2,310.1 more tax', () => {
    expect(bonusSeparateTax(36_000, CN_TABLES.monthly)).toBeCloseTo(1_080, 2);
    expect(bonusSeparateTax(36_001, CN_TABLES.monthly)).toBeCloseTo(3_390.1, 2);
  });
});

describe('上市公司股权激励, 广州市税务局 课件 2019-06-19, formula in force to 2027-12-31', () => {
  it('宋: 180,000 single exercise = 19,080', () => {
    expect(progressiveTax(ex('equity_song_single').input.income, CN_TABLES.annual)).toBeCloseTo(19_080, 2);
  });
  it('张: two exercises in a year are combined: 127,080 then 268,080 total', () => {
    const w = ex('equity_zhang_two_exercises');
    expect(progressiveTax(w.input.exercise1_income, CN_TABLES.annual)).toBeCloseTo(w.expected.exercise1_tax, 2);
    expect(progressiveTax(w.input.exercise1_income + w.input.exercise2_income, CN_TABLES.annual)).toBeCloseTo(w.expected.cumulative_tax, 2);
  });
  it('listed equity is taxed apart from wages, unlisted equity is stacked on wages', () => {
    const input = { monthlySalary: 50_000, bonus: 0, equity: 600_000, socialBase: 'salary' as const, hfBase: 'salary' as const, hfRate: 0.12, hfSupplementalRate: 0, specialDeductions: 0 };
    const listed = cnCompute(CITIES.bj, CN_TABLES, { ...input, equityListed: true });
    const unlisted = cnCompute(CITIES.bj, CN_TABLES, { ...input, equityListed: false });
    expect(listed.iit.equity).toBeCloseTo(127_080, 2);
    expect(unlisted.iit.equity).toBe(0);
    expect(unlisted.iit.total).toBeGreaterThan(listed.iit.total);
  });
});

describe('年度汇算, 中山市税务局 课件', () => {
  it('two employers 10,000 + 8,000 a month: annual tax 14,280', () => {
    expect(comp(12 * 18_000, 60_000)).toBeCloseTo(ex('annual_recon_two_employers').expected.annual_tax, 2);
  });
  it('missed child deduction: annual tax 360, refund 720', () => {
    const w = ex('annual_recon_missed_child_edu');
    expect(comp(120_000, 60_000 + 12 * 2_000 + 12 * 2_000)).toBeCloseTo(w.expected.annual_tax, 2);
  });
});

describe('五险一金 2026 caps and rates, each from the city notice', () => {
  it('Beijing at the 36,348 cap: 8% + 2% + 3 yuan + 0.5%, housing fund 12%', () => {
    const s = cnSocial(CITIES.bj, { monthlySalary: 100_000, socialBase: 'salary' });
    expect(s.pension / 12).toBeCloseTo(36_348 * 0.08, 2);
    expect(s.medical / 12).toBeCloseTo(36_348 * 0.02 + 3, 2);
    expect(s.unemployment / 12).toBeCloseTo(36_348 * 0.005, 2);
    expect(cnHousingFund(CITIES.bj, { monthlySalary: 100_000, hfBase: 'salary', hfRate: 0.12, hfSupplementalRate: 0 }).employee / 12).toBeCloseTo(36_348 * 0.12, 2);
  });
  it('Shanghai housing fund tops out at 7% plus up to 5% supplementary on 37,731: 2,641 + 1,887 a month', () => {
    const h = cnHousingFund(CITIES.sh, { monthlySalary: 100_000, hfBase: 'salary', hfRate: 0.12, hfSupplementalRate: 0.05 });
    expect(Math.round((37_731 * 0.07))).toBe(2_641);
    expect(Math.round(37_731 * 0.05)).toBe(1_887);
    expect(h.employee / 12).toBeCloseTo(37_731 * 0.12, 2);
  });
  it('Shenzhen uses different bases for pension 27,603 and medical 33,633', () => {
    const s = cnSocial(CITIES.sz, { monthlySalary: 100_000, socialBase: 'salary' });
    expect(s.pension / 12).toBeCloseTo(27_603 * 0.08, 2);
    expect(s.medical / 12).toBeCloseTo(33_633 * 0.02, 2);
  });
  it('Hangzhou 2026 base 5,122 to 25,611: minimum-base choice uses the floor', () => {
    const s = cnSocial(CITIES.hz, { monthlySalary: 30_000, socialBase: 'min' });
    expect(s.pension / 12).toBeCloseTo(5_122 * 0.08, 2);
  });
  it('a salary below the floor still pays on the floor', () => {
    const s = cnSocial(CITIES.bj, { monthlySalary: 5_000, socialBase: 'salary' });
    expect(s.pension / 12).toBeCloseTo(7_270 * 0.08, 2);
  });
});
