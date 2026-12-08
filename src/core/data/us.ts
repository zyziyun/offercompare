import raw from './us_2026.json';
import type { UsFederal, UsState, UsLocal, Filing, ByFiling } from '../lib/us';
import type { Bracket } from '../lib/brackets';

// us_2026.json is the research file with a source URL and quote for every number.
// This module only reshapes it for the engine.
const byF = <T,>(o: { single: T; marriedJoint: T }): ByFiling<T> => ({ single: o.single, mfj: o.marriedJoint });
const br = (a: { upTo: number | null; rate: number }[]): Bracket[] => a.map((b) => ({ upTo: b.upTo, rate: b.rate }));
const brF = (o: { single: any[]; marriedJoint: any[] }) => ({ single: br(o.single), mfj: br(o.marriedJoint) });

export const US_YEAR = raw.taxYear;
export const US_RETRIEVED = raw.retrieved;

export const FED: UsFederal = {
  brackets: brF(raw.federal.brackets),
  standardDeduction: byF(raw.federal.standardDeduction),
  socialSecurity: { rate: raw.fica.socialSecurity.employeeRate, wageBase: raw.fica.socialSecurity.wageBase },
  medicare: {
    rate: raw.fica.medicare.employeeRate,
    additionalRate: raw.fica.additionalMedicare.rate,
    additionalThreshold: byF(raw.fica.additionalMedicare.thresholds),
  },
  salt: {
    cap: raw.federal.saltCap.applicableLimitationAmount,
    phaseDownStart: raw.federal.saltCap.magiThreshold,
    phaseDownRate: raw.federal.saltCap.phaseDownRate,
    floor: raw.federal.saltCap.floor,
  },
  k401: { deferralLimit: raw.retirement.elective401kLimit },
};

const ca = raw.california;
const ny = raw.newYork;
const wa = raw.washington;
const zero: ByFiling<number> = { single: 0, mfj: 0 };

export const STATES: Record<UsState['id'], UsState> = {
  CA: {
    id: 'CA',
    brackets: brF(ca.brackets),
    standardDeduction: byF(ca.standardDeduction),
    exemptionCredit: byF(ca.personalExemptionCredit),
    exemptionPhaseout: {
      threshold: byF(ca.exemptionCreditPhaseout.agiThreshold),
      stepSize: ca.exemptionCreditPhaseout.stepSize.single,
      perStep: ca.exemptionCreditPhaseout.reductionPerStep,
    },
    surtax: { threshold: ca.behavioralHealthServicesTax.threshold, rate: ca.behavioralHealthServicesTax.rate },
    payroll: [{ name: 'CA SDI', rate: ca.sdi.employeeRate, deductible: true }],
  },
  NY: {
    id: 'NY',
    brackets: brF(ny.state.brackets as any),
    standardDeduction: byF(ny.state.standardDeduction),
    exemptionCredit: zero,
    nyRecapture: {
      single: { start: ny.state.recapture.appliesWhenNYAGIOver, phaseIn: ny.state.recapture.phaseInWidth, worksheets: ny.state.recapture.worksheets.single as any },
      mfj: { start: ny.state.recapture.appliesWhenNYAGIOver, phaseIn: ny.state.recapture.phaseInWidth, worksheets: ny.state.recapture.worksheets.marriedJoint as any },
    },
    tableBases: byF((ny.state.brackets as any).publishedBaseAmounts),
    payroll: [
      { name: 'NY SDI', rate: ny.sdi.employeeRate, maxAnnual: ny.sdi.maxPerYear, deductible: true },
      { name: 'NY PFL', rate: ny.pfl.employeeRate, maxAnnual: ny.pfl.annualMax, deductible: false },
    ],
  },
  WA: {
    id: 'WA',
    brackets: null,
    standardDeduction: zero,
    exemptionCredit: zero,
    payroll: [
      { name: 'WA Cares', rate: wa.waCares.employeeRate, deductible: false },
      { name: 'WA PFML', rate: wa.pfml.totalRate * wa.pfml.employeeShareOfPremium, wageCap: wa.pfml.wageCap, deductible: false },
    ],
  },
  TX: { id: 'TX', brackets: null, standardDeduction: zero, exemptionCredit: zero, payroll: [] },
};

export const LOCALS: Record<UsLocal['id'], UsLocal> = {
  NYC: { id: 'NYC', brackets: brF(ny.nyc.brackets) },
};

// Rent defaults: HUD FY2027 Fair Market Rents, 1 bedroom, effective 2026-10-01.
// https://www.huduser.gov/portal/datasets/fmr/fmr2027/FY2027_FMR_Schedule.pdf
export const METROS = {
  sf: { state: 'CA', local: null, zh: '旧金山湾区北部 · 加州', en: 'San Francisco, CA', rent: 3003, fmrArea: 'San Francisco, CA HMFA' },
  sj: { state: 'CA', local: null, zh: '南湾 圣何塞 · 加州', en: 'San Jose and South Bay, CA', rent: 2778, fmrArea: 'San Jose-Sunnyvale-Santa Clara, CA HMFA' },
  la: { state: 'CA', local: null, zh: '洛杉矶 · 加州', en: 'Los Angeles, CA', rent: 2402, fmrArea: 'Los Angeles-Long Beach-Glendale, CA HMFA' },
  sea: { state: 'WA', local: null, zh: '西雅图 · 华盛顿州', en: 'Seattle, WA', rent: 2180, fmrArea: 'Seattle-Bellevue, WA HMFA' },
  nyc: { state: 'NY', local: 'NYC', zh: '纽约市 · 交州税和市税', en: 'New York City, NY', rent: 2729, fmrArea: 'New York, NY HMFA' },
  aus: { state: 'TX', local: null, zh: '奥斯汀 · 德州', en: 'Austin, TX', rent: 1530, fmrArea: 'Austin-Round Rock-San Marcos, TX MSA' },
} as const satisfies Record<string, { state: UsState['id']; local: UsLocal['id'] | null; zh: string; en: string; rent: number; fmrArea: string }>;

export type MetroId = keyof typeof METROS;
export type { Filing };
