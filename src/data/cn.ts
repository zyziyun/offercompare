import raw from './cn_2026.json';
import type { CnCity, CnTaxTables } from '../lib/cn';
import type { Bracket } from '../lib/brackets';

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

type CityMeta = CnCity & { zh: string; en: string; rentExample: number; period: string; caveat?: { zh: string; en: string } };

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
    zh: '北京', en: 'Beijing', rentExample: 6_000, period: bj.social_insurance_year,
    ...sameBase(bj, bj.employee_rates.medical, v(bj.employee_rates.medical_fixed_monthly_yuan)),
    housingFund: hf(bj.housing_fund, 0.12),
  },
  sh: {
    zh: '上海', en: 'Shanghai', rentExample: 6_500, period: sh.social_insurance_year,
    ...sameBase(sh),
    housingFund: hf(sh.housing_fund, 0.07, v(sh.housing_fund.supplementary.rate_max)),
  },
  sz: {
    zh: '深圳', en: 'Shenzhen', rentExample: 5_000, period: '2026-07 至 2027-06',
    pension: { lower: v(sz.pension.base_2026_07_onward.lower), upper: v(sz.pension.base_2026_07_onward.upper), rate: v(sz.pension.employee_rate) },
    medical: { lower: v(sz.medical.base_2026_calendar_year.lower), upper: v(sz.medical.base_2026_calendar_year.upper), rate: v(sz.medical.tier1.employee) },
    // Unemployment base is the city rule applied by us, not a published 2026 figure. Flagged on the Sources page.
    unemployment: { lower: 2520, upper: 48471, rate: v(sz.unemployment.employee_rate) },
    housingFund: hf(sz.housing_fund, 0.12),
    caveat: {
      zh: '深圳的失业保险基数和公积金上限 48,471 是按官方规则推算的，官方没有直接公布这个数；医保按一档 2% 算，非深户选二档是 0.5%。',
      en: 'Shenzhen’s unemployment base and the 48,471 housing fund cap are derived from the official rule, not published directly. Medical uses tier 1 at 2%; non-hukou staff on tier 2 pay 0.5%.',
    },
  },
  hz: {
    zh: '杭州', en: 'Hangzhou', rentExample: 4_000, period: '2026 自然年',
    ...sameBase(hz),
    housingFund: hf(hz.housing_fund, 0.12),
  },
} satisfies Record<string, CityMeta>;

export type CityId = keyof typeof CITIES;
export const CN_GENERATED = raw._meta.generated;
