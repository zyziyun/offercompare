import { describe, it, expect } from 'vitest';
import { tokens, contrastPairs, contrast } from '../../src/core/tokens';

describe('design tokens', () => {
  for (const [fg, bg, min] of contrastPairs) {
    it(`${fg} on ${bg} is at least ${min}:1`, () => {
      expect(contrast(tokens[fg], tokens[bg])).toBeGreaterThanOrEqual(min);
    });
  }
});
