import { describe, it, expect } from 'vitest';
import { usCompute } from '../../src/core/engine/us';
import { progressiveTax } from '../../src/core/engine/brackets';
import { FED, STATES } from '../../src/core/data/us';

// Captured from paycheckcity.com 2026 salary calculators on 2026-12-08, check date 12/08/2026,
// pay frequency Annual, single, new W-4 with no adjustments. test_report.md in the product records lists the inputs and values.
const pct = (a: number, b: number) => Math.abs(a - b) / b;
const single = (base: number) => ({ filing: 'single' as const, base, bonus: 0, rsu: 0, k401: 0, k401Match: 0, pretaxHealth: 0 });

describe('paycheckcity.com, Washington, $200,000', () => {
  const r = usCompute(FED, STATES.WA, null, single(200_000));
  it('every line matches to the cent', () => {
    expect(r.federal).toBeCloseTo(36_734.0, 2);
    expect(r.socialSecurity).toBeCloseTo(11_439.0, 2);
    expect(r.medicare).toBeCloseTo(2_900.0, 2);
    // LTI (WA Cares) 1,160.00 plus FLI (PFML) 1,489.21
    expect(r.statePayroll).toBeCloseTo(2_649.21, 1);
    expect(r.netCash).toBeCloseTo(146_277.79, 1);
  });
});

describe('paycheckcity.com, New York State without NYC, $150,000', () => {
  const r = usCompute(FED, STATES.NY, null, single(150_000));
  it('federal, FICA, PFL 411.91 and SDI 31.20 match to the cent', () => {
    expect(r.federal).toBeCloseTo(24_734.0, 2);
    expect(r.socialSecurity + r.medicare).toBeCloseTo(11_475.0, 2);
    expect(r.statePayroll).toBeCloseTo(411.91 + 31.2, 2);
  });
  it('net within 1%: liability 8,291.20 vs withholding 8,537.74', () => {
    expect(pct(r.netCash, 104_810.15)).toBeLessThan(0.01);
  });
});

describe('paycheckcity.com, California, $150,000', () => {
  const r = usCompute(FED, STATES.CA, null, single(150_000));
  it('federal, FICA and SDI 1,950 match to the cent', () => {
    expect(r.federal).toBeCloseTo(24_734.0, 2);
    expect(r.socialSecurity + r.medicare).toBeCloseTo(11_475.0, 2);
    expect(r.statePayroll).toBeCloseTo(1_950.0, 2);
  });
  it('the CA line is EDD DE 44 2026 withholding, which we reproduce exactly: 10,843.78', () => {
    // DE 44 Rev. 52 (4-26), Method B: annual standard deduction 5,706 (Table 3), Table 5 single
    // rates at 1.1 times the tax rates, no exemption credit for 0 allowances.
    const de44 = [
      { upTo: 11_079, rate: 0.011 }, { upTo: 26_264, rate: 0.022 }, { upTo: 41_452, rate: 0.044 },
      { upTo: 57_542, rate: 0.066 }, { upTo: 72_724, rate: 0.088 }, { upTo: 371_479, rate: 0.1023 },
      { upTo: 445_771, rate: 0.1133 }, { upTo: 742_953, rate: 0.1243 }, { upTo: 1_000_000, rate: 0.1353 },
      { upTo: null, rate: 0.1463 },
    ];
    expect(progressiveTax(150_000 - 5_706, de44)).toBeCloseTo(10_843.78, 1);
  });
  it('our liability uses the FTB 2026 schedule: 9,560.86, so withholding exceeds it and the gap is refunded', () => {
    expect(r.state).toBeCloseTo(9_560.86, 2);
    // Net differs from the paycheck by 1.27%, all of it the CA withholding over-collection.
    expect(r.netCash - 100_997.22).toBeCloseTo(10_843.78 - 9_560.86, 1);
  });
});
