import { usCompute, type UsInput, type UsResult, type Filing } from './us';
import { cnCompute, type CnInput, type CnResult } from './cn';
import { FED, STATES, LOCALS, METROS, type MetroId } from '../data/us';
import { CITIES, CN_TABLES, CN_DEDUCTIONS, type CityId } from '../data/cn';

/** Everything the calculator form holds. Money is in the currency of its side. */
export interface Scenario {
  metro: MetroId;
  filing: Filing;
  base: number;
  bonus: number;
  rsu: number;
  k401: number;
  k401Match: number;
  pretaxHealth: number;
  usRent: number;
  usOther: number;

  city: CityId;
  monthly: number;
  cnBonus: number;
  equity: number;
  listed: boolean;
  socialBase: 'salary' | 'min';
  hfRate: number;
  hfSupp: number;
  rentDeduction: boolean;
  children: number;
  elderly: number;
  cnRent: number;
  cnOther: number;

  fx: number;
}

export interface Side<R> {
  tax: R;
  rent: number;
  other: number;
  cashLeft: number;
  locked: number;
  saved: number;
  /** All taxes and mandatory contributions except retirement savings, over gross. */
  effectiveRate: number;
}

export interface Comparison {
  us: Side<UsResult>;
  cn: Side<CnResult>;
  usSavedCny: number;
  /** CNY per USD at which both sides save the same. Null when the US side saves nothing. */
  breakeven: number | null;
  /** Positive when the US side saves more, in CNY at the market rate. */
  diffCny: number;
}

export function cnSpecialDeductions(s: Pick<Scenario, 'rentDeduction' | 'children' | 'elderly'>): number {
  const d = CN_DEDUCTIONS;
  return 12 * ((s.rentDeduction ? d.rentTier1 : 0) + s.children * d.perChild + Math.min(s.elderly, d.elderlyMax));
}

export function compare(s: Scenario): Comparison {
  const metro = METROS[s.metro];
  const usInput: UsInput = {
    filing: s.filing,
    base: s.base,
    bonus: s.bonus,
    rsu: s.rsu,
    k401: s.k401,
    k401Match: s.k401Match,
    pretaxHealth: s.pretaxHealth,
  };
  const usTax = usCompute(FED, STATES[metro.state], metro.local ? LOCALS[metro.local] : null, usInput);

  const city = CITIES[s.city];
  const cnInput: CnInput = {
    monthlySalary: s.monthly,
    baseWage: s.monthly + s.cnBonus / 12,
    bonus: s.cnBonus,
    equity: s.equity,
    equityListed: s.listed,
    socialBase: s.socialBase,
    hfBase: s.socialBase,
    hfRate: s.hfRate,
    hfSupplementalRate: s.hfSupp,
    specialDeductions: cnSpecialDeductions(s),
  };
  const cnTax = cnCompute(city, CN_TABLES, cnInput);

  const side = <R extends { gross: number; netCash: number; lockedSavings: number }>(
    tax: R,
    rentM: number,
    otherM: number,
    taxesAndMandatory: number,
  ): Side<R> => {
    const rent = 12 * rentM;
    const other = 12 * otherM;
    const cashLeft = tax.netCash - rent - other;
    return {
      tax,
      rent,
      other,
      cashLeft,
      locked: tax.lockedSavings,
      saved: cashLeft + tax.lockedSavings,
      effectiveRate: tax.gross > 0 ? taxesAndMandatory / tax.gross : 0,
    };
  };

  const us = side(
    usTax,
    s.usRent,
    s.usOther,
    usTax.federal + usTax.socialSecurity + usTax.medicare + usTax.state + usTax.local + usTax.statePayroll,
  );
  const cn = side(cnTax, s.cnRent, s.cnOther, cnTax.iit.total + cnTax.social.total);
  const usSavedCny = us.saved * s.fx;
  return {
    us,
    cn,
    usSavedCny,
    breakeven: us.saved > 0 ? cn.saved / us.saved : null,
    diffCny: usSavedCny - cn.saved,
  };
}

/**
 * US total pay, taken as base salary, at which the US side saves as much as the China side
 * at the given exchange rate. Everything else in the scenario stays the same, except that
 * bonus and RSU are folded into base, which does not change US tax.
 */
export function usPayToMatch(s: Scenario, metro: MetroId = s.metro): number | null {
  const target = compare(s).cn.saved / s.fx;
  const savedAt = (pay: number) => compare({ ...s, metro, base: pay, bonus: 0, rsu: 0, usRent: s.metro === metro ? s.usRent : METROS[metro].rent }).us.saved;
  let lo = 0;
  let hi = 5_000_000;
  if (savedAt(hi) < target) return null;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (savedAt(mid) < target) lo = mid;
    else hi = mid;
  }
  return hi;
}
