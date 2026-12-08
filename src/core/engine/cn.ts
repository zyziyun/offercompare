import { progressiveTax, marginalRate, clamp, type Bracket } from './brackets';

/** One insurance line: base limits are monthly RMB, rate is the employee share. */
export interface CnInsurance {
  lower: number;
  upper: number;
  rate: number;
  /** Fixed monthly amount on top of the rate, e.g. Beijing's 3 RMB for 大额医疗互助. */
  fixedMonthly?: number;
}

export interface CnCity {
  pension: CnInsurance;
  medical: CnInsurance;
  unemployment: CnInsurance;
  housingFund: {
    lower: number;
    upper: number;
    rateMin: number;
    rateMax: number;
    defaultRate: number;
    /** Shanghai 补充公积金 upper rate. 0 where there is none. */
    supplementalMax: number;
  };
}

export interface CnTaxTables {
  /** 综合所得 annual table, 3% to 45%. */
  annual: Bracket[];
  /** 按月换算后的综合所得税率表, used for 全年一次性奖金. */
  monthly: Bracket[];
  /** 基本减除费用, 60,000 per year. */
  basicDeduction: number;
}

export type BaseChoice = 'salary' | 'min' | number;

export interface CnInput {
  monthlySalary: number;
  /** Monthly wage used for the social insurance and housing fund bases. The legal base is the
   *  average monthly wage including bonuses, so callers pass salary plus bonus / 12. Defaults to monthlySalary. */
  baseWage?: number;
  /** 全年一次性奖金 in RMB. */
  bonus: number;
  /** Equity income that vests or is exercised in the year, RMB. */
  equity: number;
  equityListed: boolean;
  socialBase: BaseChoice;
  hfBase: BaseChoice;
  hfRate: number;
  /** Shanghai 补充公积金 rate, 0 elsewhere. */
  hfSupplementalRate: number;
  /** 专项附加扣除, annual RMB total. */
  specialDeductions: number;
}

export interface CnResult {
  gross: number;
  social: { pension: number; medical: number; unemployment: number; total: number };
  housingFund: { employee: number; employer: number };
  iit: {
    comprehensive: number;
    bonus: number;
    equity: number;
    total: number;
    bonusMethod: 'separate' | 'combined';
    /** Total IIT under each bonus method, so both can be shown. */
    ifSeparate: number;
    ifCombined: number;
    marginalRate: number;
  };
  /** Cash after social insurance, housing fund and IIT. */
  netCash: number;
  /** Housing fund, employee plus employer: money in an account you own. */
  lockedSavings: number;
}

/** Quick deduction (速算扣除数) for each bracket, derived from the brackets themselves. */
export function quickDeductions(brackets: Bracket[]): number[] {
  let floor = 0;
  return brackets.map((b) => {
    const qd = floor * b.rate - progressiveTax(floor, brackets);
    floor = b.upTo ?? floor;
    return Math.round(qd);
  });
}

/** Tax on a 全年一次性奖金 taxed on its own: rate from bonus/12 in the monthly table. */
export function bonusSeparateTax(bonus: number, monthly: Bracket[]): number {
  if (bonus <= 0) return 0;
  const per = bonus / 12;
  const qds = quickDeductions(monthly);
  const i = monthly.findIndex((b) => b.upTo === null || per <= b.upTo);
  return bonus * monthly[i].rate - qds[i];
}

export function resolveBase(choice: BaseChoice, salary: number, lower: number, upper: number): number {
  if (choice === 'min') return lower;
  const raw = choice === 'salary' ? salary : choice;
  return clamp(raw, lower, upper);
}

export function cnSocial(city: CnCity, input: Pick<CnInput, 'monthlySalary' | 'socialBase' | 'baseWage'>) {
  const wage = input.baseWage ?? input.monthlySalary;
  const line = (ins: CnInsurance) =>
    12 * (resolveBase(input.socialBase, wage, ins.lower, ins.upper) * ins.rate + (ins.fixedMonthly ?? 0));
  const pension = line(city.pension);
  const medical = line(city.medical);
  const unemployment = line(city.unemployment);
  return { pension, medical, unemployment, total: pension + medical + unemployment };
}

export function cnHousingFund(city: CnCity, input: Pick<CnInput, 'monthlySalary' | 'hfBase' | 'hfRate' | 'hfSupplementalRate' | 'baseWage'>) {
  const hf = city.housingFund;
  const base = resolveBase(input.hfBase, input.baseWage ?? input.monthlySalary, hf.lower, hf.upper);
  const rate = clamp(input.hfRate, hf.rateMin, hf.rateMax) + clamp(input.hfSupplementalRate, 0, hf.supplementalMax);
  const employee = 12 * base * rate;
  return { employee, employer: employee };
}

export function cnCompute(city: CnCity, tables: CnTaxTables, input: CnInput): CnResult {
  const salary = 12 * input.monthlySalary;
  const social = cnSocial(city, input);
  const hf = cnHousingFund(city, input);
  const deductions = tables.basicDeduction + social.total + hf.employee + input.specialDeductions;

  // Listed-company equity is taxed on its own with the annual table (财税〔2018〕164号 第二条,
  // extended by 公告2023年第25号). Unlisted equity is treated as wage income in 综合所得.
  const listedEquity = input.equityListed ? input.equity : 0;
  const wageEquity = input.equityListed ? 0 : input.equity;
  const equityTax = progressiveTax(listedEquity, tables.annual);

  const compTax = (income: number) => progressiveTax(Math.max(0, income - deductions), tables.annual);
  const sepComp = compTax(salary + wageEquity);
  const sepBonus = bonusSeparateTax(input.bonus, tables.monthly);
  const combComp = compTax(salary + wageEquity + input.bonus);
  const ifSeparate = sepComp + sepBonus + equityTax;
  const ifCombined = combComp + equityTax;
  const useSeparate = ifSeparate <= ifCombined;

  const comprehensive = useSeparate ? sepComp : combComp;
  const bonusTax = useSeparate ? sepBonus : 0;
  const total = comprehensive + bonusTax + equityTax;
  const gross = salary + input.bonus + input.equity;
  const taxableComp = Math.max(0, salary + wageEquity + (useSeparate ? 0 : input.bonus) - deductions);

  return {
    gross,
    social,
    housingFund: hf,
    iit: {
      comprehensive,
      bonus: bonusTax,
      equity: equityTax,
      total,
      bonusMethod: useSeparate ? 'separate' : 'combined',
      ifSeparate,
      ifCombined,
      marginalRate: marginalRate(taxableComp, tables.annual),
    },
    netCash: gross - social.total - hf.employee - total,
    lockedSavings: hf.employee + hf.employer,
  };
}
