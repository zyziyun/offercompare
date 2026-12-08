import { progressiveTax, marginalRate, type Bracket } from './brackets';

export type Filing = 'single' | 'mfj';
export type ByFiling<T> = Record<Filing, T>;

export interface UsFederal {
  brackets: ByFiling<Bracket[]>;
  standardDeduction: ByFiling<number>;
  socialSecurity: { rate: number; wageBase: number };
  medicare: { rate: number; additionalRate: number; additionalThreshold: ByFiling<number> };
  /** SALT itemized deduction cap and its phase-down for high income. */
  salt: { cap: number; phaseDownStart: number; phaseDownRate: number; floor: number };
  k401: { deferralLimit: number };
}

/** One IT-201 / IT-2105 tax computation worksheet for NYAGI above $107,650. */
export interface NyWorksheet {
  ws: number;
  nyagi: [number, number | null];
  ti?: [number, number | null];
  /** Type A: whole TI at one flat rate, phased in over $50,000 of NYAGI. */
  flatRate?: number;
  fullFlatIfNYAGIAtLeast?: number;
  /** Type B: table tax plus recapture base plus phased incremental benefit. */
  recaptureBase?: number;
  incrementalBenefit?: number;
  excessOver?: number;
  /** NYAGI over $25M: whole TI at the top rate. */
  flatRateOnAllTI?: number;
}

export interface NyRecapture {
  start: number;
  phaseIn: number;
  worksheets: NyWorksheet[];
}

export interface UsState {
  id: 'CA' | 'NY' | 'WA' | 'TX';
  brackets: ByFiling<Bracket[]> | null;
  standardDeduction: ByFiling<number>;
  /** CA personal exemption credit, subtracted from tax. */
  exemptionCredit: ByFiling<number>;
  /** CA: the credit drops by `perStep` (per filing status: one personal credit single, two joint) for each `stepSize` (or part) of AGI over the threshold. */
  exemptionPhaseout?: { threshold: ByFiling<number>; stepSize: number; perStep: ByFiling<number> };
  /** CA Behavioral Health Services Tax: extra rate on taxable income above a threshold. */
  surtax?: { threshold: number; rate: number };
  nyRecapture?: ByFiling<NyRecapture>;
  /** NY publishes whole-dollar base amounts at each bracket floor. */
  tableBases?: ByFiling<Record<string, number>>;
  /** Employee payroll programs: SDI, PFL, PFML, WA Cares. */
  payroll: StatePayroll[];
}

export interface StatePayroll {
  name: string;
  rate: number;
  wageCap?: number;
  maxAnnual?: number;
  /** IRS Schedule A names it as a state income tax, so it counts toward SALT. */
  deductible: boolean;
}

export function payrollAmount(p: StatePayroll, wages: number): number {
  const amt = (p.wageCap ? Math.min(wages, p.wageCap) : wages) * p.rate;
  return p.maxAnnual !== undefined ? Math.min(amt, p.maxAnnual) : amt;
}

export interface UsLocal {
  id: 'NYC';
  brackets: ByFiling<Bracket[]>;
}

export interface UsInput {
  filing: Filing;
  base: number;
  bonus: number;
  /** RSU value vesting in the year, taxed as wages at vest. */
  rsu: number;
  /** Employee pre-tax 401(k) deferral. Capped at the annual limit. */
  k401: number;
  /** Employer 401(k) match, not taxed now. */
  k401Match: number;
  /** Employee share of health premiums and other Section 125 pre-tax deductions. */
  pretaxHealth: number;
}

export interface UsResult {
  gross: number;
  federal: number;
  federalDeduction: { type: 'standard' | 'itemized'; amount: number; saltCapped: boolean };
  socialSecurity: number;
  medicare: number;
  state: number;
  local: number;
  statePayroll: number;
  k401: number;
  pretaxHealth: number;
  netCash: number;
  lockedSavings: number;
  marginalFederal: number;
}

/** NY table tax: published whole-dollar base at each bracket floor plus the marginal rate. */
export function nyTableTax(ti: number, brackets: Bracket[], bases?: Record<string, number>): number {
  if (ti <= 0) return 0;
  if (!bases) return progressiveTax(ti, brackets);
  let floor = 0;
  for (const b of brackets) {
    if (b.upTo === null || ti <= b.upTo) {
      const base = floor === 0 ? 0 : (bases[String(floor)] ?? progressiveTax(floor, brackets));
      return base + (ti - floor) * b.rate;
    }
    floor = b.upTo;
  }
  return progressiveTax(ti, brackets);
}

const round4 = (x: number) => Math.round(x * 10000) / 10000;
const inRange = (x: number, [lo, hi]: [number, number | null]) => x > lo && (hi === null || x <= hi);

/** New York State tax with the benefit recapture worksheets (IT-2105-I 2026, pages 3 to 5). */
export function nyTax(ti: number, nyagi: number, brackets: Bracket[], rc: NyRecapture, bases?: Record<string, number>): number {
  const table = nyTableTax(ti, brackets, bases);
  if (nyagi <= rc.start) return table;
  for (const w of rc.worksheets) {
    if (w.flatRateOnAllTI !== undefined) {
      if (inRange(nyagi, w.nyagi)) return ti * w.flatRateOnAllTI;
      continue;
    }
    const tiOk = w.ti ? ti > w.ti[0] - (w.ti[0] === 0 ? 1 : 0) && (w.ti[1] === null || ti <= w.ti[1]) : true;
    if (!inRange(nyagi, w.nyagi) || !tiOk) continue;
    if (w.flatRate !== undefined) {
      const flat = ti * w.flatRate;
      if (nyagi >= (w.fullFlatIfNYAGIAtLeast ?? Infinity)) return flat;
      return table + (flat - table) * round4((nyagi - rc.start) / rc.phaseIn);
    }
    const frac = round4(Math.min(nyagi - (w.excessOver as number), rc.phaseIn) / rc.phaseIn);
    return table + (w.recaptureBase as number) + (w.incrementalBenefit as number) * frac;
  }
  return table;
}

export function usCompute(fed: UsFederal, state: UsState, local: UsLocal | null, input: UsInput): UsResult {
  const f = input.filing;
  const gross = input.base + input.bonus + input.rsu;
  const k401 = Math.min(input.k401, fed.k401.deferralLimit, gross);
  const pretaxHealth = Math.min(input.pretaxHealth, gross - k401);
  // Wages after pre-tax deductions: federal and state AGI for a W-2-only household.
  const agi = gross - k401 - pretaxHealth;
  // FICA: Section 125 deductions are excluded, 401(k) deferrals are not.
  const ficaWages = gross - pretaxHealth;

  const socialSecurity = Math.min(ficaWages, fed.socialSecurity.wageBase) * fed.socialSecurity.rate;
  const medicare =
    ficaWages * fed.medicare.rate +
    Math.max(0, ficaWages - fed.medicare.additionalThreshold[f]) * fed.medicare.additionalRate;

  const statePayroll = state.payroll.reduce((sum, p) => sum + payrollAmount(p, ficaWages), 0);

  let stateTax = 0;
  let localTax = 0;
  if (state.brackets) {
    const taxable = Math.max(0, agi - state.standardDeduction[f]);
    if (state.nyRecapture) {
      stateTax = nyTax(taxable, agi, state.brackets[f], state.nyRecapture[f], state.tableBases?.[f]);
    } else {
      stateTax = progressiveTax(taxable, state.brackets[f]);
    }
    if (state.surtax) stateTax += Math.max(0, taxable - state.surtax.threshold) * state.surtax.rate;
    let credit = state.exemptionCredit[f];
    const po = state.exemptionPhaseout;
    if (po && agi > po.threshold[f]) credit = Math.max(0, credit - po.perStep[f] * Math.ceil((agi - po.threshold[f]) / po.stepSize));
    stateTax = Math.max(0, stateTax - credit);
    if (local) localTax = progressiveTax(taxable, local.brackets[f]);
  }

  // Federal: the larger of the standard deduction and itemizing state and local income tax
  // (plus SDI, which the IRS treats as a state income tax) under the SALT cap.
  // Renters with no other itemized deductions are assumed.
  const sdi = state.payroll.filter((p) => p.deductible).reduce((sum, p) => sum + payrollAmount(p, ficaWages), 0);
  const s = fed.salt;
  const saltCap = Math.max(s.floor, s.cap - Math.max(0, agi - s.phaseDownStart) * s.phaseDownRate);
  const itemized = Math.min(stateTax + localTax + sdi, saltCap);
  const useItemized = itemized > fed.standardDeduction[f];
  const deduction = useItemized ? itemized : fed.standardDeduction[f];
  const fedTaxable = Math.max(0, agi - deduction);
  const federal = progressiveTax(fedTaxable, fed.brackets[f]);

  const netCash = gross - federal - socialSecurity - medicare - stateTax - localTax - statePayroll - k401 - pretaxHealth;
  return {
    gross,
    federal,
    federalDeduction: { type: useItemized ? 'itemized' : 'standard', amount: deduction, saltCapped: stateTax + localTax + sdi > saltCap },
    socialSecurity,
    medicare,
    state: stateTax,
    local: localTax,
    statePayroll,
    k401,
    pretaxHealth,
    netCash,
    lockedSavings: k401 + input.k401Match,
    marginalFederal: marginalRate(fedTaxable, fed.brackets[f]),
  };
}
