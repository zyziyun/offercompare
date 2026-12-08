import raw from './cn_2026.json';
import type { CnCity, CnTaxTables } from '../engine/cn';
import type { Bracket } from '../engine/brackets';

// cn_2026.json is the research file with an official source for every number.
// This module only reshapes it for the engine.
const c = raw.cities as any;
const n = raw.national_iit as any;
const br = (a: { upto: number | null; rate: number }[]): Bracket[] => a.map((b) => ({ upTo: b.upto, rate: b.rate }));
const v = (x: any) => (x && typeof x === 'object' && 'value' in x ? x.value : x);

export const CN_TABLES: CnTaxTables = {
  annual: br(n.comprehensive_income_annual_table.brackets),
  monthly: br(n.monthly_converted_table.brackets),
  basicDeduction: v(n.basic_deduction_annual),
};

const sd = n.special_additional_deductions;
export const CN_DEDUCTIONS = {
  perChild: v(sd.child_education_per_child_monthly),
  elderlyMax: v(sd.elderly_support_only_child_monthly),
  rentTier1: v(sd.housing_rent_monthly.tier1_municipality_provincial_capital_planned_city),
};

// Labels and notes for each city live in the locale files under cities and cityNotes.
// period is the span the contribution bases apply to, as ISO months.
type CityMeta = CnCity & { rentExample: number; period: { from: string; to: string }; derived?: boolean };

const sameBase = (city: any, med = city.employee_rates.medical, fixed = 0): Pick<CnCity, 'pension' | 'medical' | 'unemployment'> => {
  const lower = v(city.social_insurance_base.lower);
  const upper = v(city.social_insurance_base.upper);
  return {
    pension: { lower, upper, rate: v(city.employee_rates.pension) },
    medical: { lower, upper, rate: v(med), fixedMonthly: fixed },
    unemployment: { lower, upper, rate: v(city.employee_rates.unemployment) },
  };
};
const hf = (h: any, defaultRate: number, supplementalMax = 0) => ({
  lower: v(h.base_lower),
  upper: v(h.base_upper),
  rateMin: v(h.rate_min),
  rateMax: v(h.rate_max),
  defaultRate,
  supplementalMax,
});

const bj = c.beijing;
const sh = c.shanghai;
const sz = c.shenzhen;
const hz = c.hangzhou;

// rentExample is an example a user should replace, not an official figure.
export const CITIES = {
  bj: {
    rentExample: 6_000, period: { from: '2026-07', to: '2027-06' },
    ...sameBase(bj, bj.employee_rates.medical, v(bj.employee_rates.medical_fixed_monthly_yuan)),
    housingFund: hf(bj.housing_fund, 0.12),
  },
  sh: {
    rentExample: 6_500, period: { from: '2026-07', to: '2027-06' },
    ...sameBase(sh),
    housingFund: hf(sh.housing_fund, 0.07, v(sh.housing_fund.supplementary.rate_max)),
  },
  sz: {
    rentExample: 5_000, period: { from: '2026-07', to: '2027-06' }, derived: true,
    pension: { lower: v(sz.pension.base_2026_07_onward.lower), upper: v(sz.pension.base_2026_07_onward.upper), rate: v(sz.pension.employee_rate) },
    medical: { lower: v(sz.medical.base_2026_calendar_year.lower), upper: v(sz.medical.base_2026_calendar_year.upper), rate: v(sz.medical.tier1.employee) },
    // Unemployment uses the same derived base as the housing fund: the city rule applied by us, not a
    // published 2026 figure. The calculator shows cityNotes.sz under the city picker.
    unemployment: { lower: v(sz.housing_fund.base_lower), upper: v(sz.housing_fund.base_upper), rate: v(sz.unemployment.employee_rate) },
    housingFund: hf(sz.housing_fund, 0.12),
  },
  hz: {
    rentExample: 4_000, period: { from: '2026-01', to: '2026-12' },
    ...sameBase(hz),
    housingFund: hf(hz.housing_fund, 0.12),
  },
} satisfies Record<string, CityMeta>;

export type CityId = keyof typeof CITIES;
export const CN_GENERATED = raw._meta.generated;
