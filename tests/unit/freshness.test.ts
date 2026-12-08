// Fails when the published data has expired, so the weekly workflow turns red and GitHub emails the owner.
import { describe, it, expect } from 'vitest';
import { CITIES } from '../../src/core/data/cn';
import { US_YEAR } from '../../src/core/data/us';
import { FX } from '../../src/core/data/fx';

const today = new Date(process.env.FRESHNESS_DATE ?? Date.now());
const ym = today.toISOString().slice(0, 7);

describe('data freshness', () => {
  for (const [id, c] of Object.entries(CITIES)) {
    it(`${id} contribution bases still apply (${c.period.from} to ${c.period.to})`, () => {
      expect(ym <= c.period.to).toBe(true);
    });
  }
  it(`US tables are for the current tax year or later (${US_YEAR})`, () => {
    expect(US_YEAR).toBeGreaterThanOrEqual(today.getUTCFullYear());
  });
  it(`exchange rate is less than 45 days old (${FX.date})`, () => {
    expect((today.getTime() - new Date(FX.date).getTime()) / 86_400_000).toBeLessThan(45);
  });
});
