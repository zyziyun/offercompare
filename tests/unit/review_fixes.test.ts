import { describe, it, expect } from 'vitest';
import { compare } from '../../src/core/engine/compare';
import { cnSocial, cnHousingFund } from '../../src/core/engine/cn';
import { STATES } from '../../src/core/data/us';
import { CITIES } from '../../src/core/data/cn';
import { DEFAULT_SCENARIO } from '../../src/core/data/defaults';

describe('China contribution base includes the bonus', () => {
  // The legal base is the average monthly wage, bonuses included, capped by the city limits.
  it('Beijing: 20,000 a month plus a 120,000 bonus sets the base at 30,000', () => {
    const r = compare({ ...DEFAULT_SCENARIO, city: 'bj', monthly: 20_000, cnBonus: 120_000, hfRate: 0.12, hfSupp: 0, socialBase: 'salary' });
    const bj = CITIES.bj;
    expect(r.cn.tax.social.pension).toBeCloseTo(12 * 30_000 * bj.pension.rate, 6);
    expect(r.cn.tax.housingFund.employee).toBeCloseTo(12 * 30_000 * 0.12, 6);
  });

  it('the base is still capped at the city upper limit', () => {
    const r = compare({ ...DEFAULT_SCENARIO, city: 'bj', monthly: 30_000, cnBonus: 600_000, socialBase: 'salary' });
    expect(r.cn.tax.social.pension).toBeCloseTo(12 * CITIES.bj.pension.upper * CITIES.bj.pension.rate, 6);
  });

  it('engine default without baseWage keeps using the monthly salary', () => {
    const a = cnSocial(CITIES.sh, { monthlySalary: 20_000, socialBase: 'salary' });
    const b = cnSocial(CITIES.sh, { monthlySalary: 20_000, socialBase: 'salary', baseWage: 25_000 });
    expect(b.pension / a.pension).toBeCloseTo(25_000 / 20_000, 9);
    const hf = cnHousingFund(CITIES.sh, { monthlySalary: 20_000, hfBase: 'salary', hfRate: 0.07, hfSupplementalRate: 0, baseWage: 25_000 });
    expect(hf.employee).toBeCloseTo(12 * 25_000 * 0.07, 6);
  });
});

describe('CA exemption credit phase-out', () => {
  // FTB AGI limitation worksheet: each personal credit drops $6 per $2,500 step; joint returns have two.
  it('joint filers lose $12 per step, single filers $6', () => {
    const po = STATES.CA.exemptionPhaseout!;
    expect(po.perStep.single).toBe(6);
    expect(po.perStep.mfj).toBe(12);
  });

  it('a joint return just over the threshold pays $12 more state tax per step than without the phase-out', () => {
    const base = { ...DEFAULT_SCENARIO, metro: 'sj' as const, filing: 'mfj' as const, bonus: 0, rsu: 0, k401: 0, k401Match: 0, pretaxHealth: 0 };
    const threshold = STATES.CA.exemptionPhaseout!.threshold.mfj;
    const below = compare({ ...base, base: threshold }).us.tax.state;
    const oneStep = compare({ ...base, base: threshold + 100 }).us.tax.state;
    // 100 more dollars of AGI: bracket tax on $100 plus one $12 step of lost credit.
    const marginal = oneStep - below - 12;
    expect(marginal).toBeGreaterThan(0);
    expect(marginal).toBeLessThan(100 * 0.124);
  });
});
