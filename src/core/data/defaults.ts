import type { Scenario } from '../engine/compare';
import { METROS } from './us';
import { CITIES } from './cn';
import { FX } from './fx';

// The calculator opens with this example. It is an illustration, not anyone's real offer.
export const DEFAULT_SCENARIO: Scenario = {
  metro: 'sj',
  filing: 'single',
  base: 180_000,
  bonus: 20_000,
  rsu: 60_000,
  k401: 24_500,
  k401Match: 9_000,
  pretaxHealth: 0,
  usRent: METROS.sj.rent,
  usOther: 2_000,

  city: 'bj',
  monthly: 40_000,
  cnBonus: 120_000,
  equity: 0,
  listed: true,
  socialBase: 'salary',
  hfRate: CITIES.bj.housingFund.defaultRate,
  hfSupp: 0,
  rentDeduction: true,
  children: 0,
  elderly: 0,
  cnRent: CITIES.bj.rentExample,
  cnOther: 6_000,

  fx: FX.rate,
};
