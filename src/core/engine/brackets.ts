/** A progressive bracket. `upTo` is the top of the bracket; null means no top. */
export interface Bracket {
  upTo: number | null;
  rate: number;
}

/** Tax on `income` under a progressive schedule, computed bracket by bracket. */
export function progressiveTax(income: number, brackets: Bracket[]): number {
  if (income <= 0) return 0;
  let tax = 0;
  let floor = 0;
  for (const b of brackets) {
    const top = b.upTo ?? Infinity;
    if (income <= floor) break;
    tax += (Math.min(income, top) - floor) * b.rate;
    floor = top;
  }
  return tax;
}

/** Rate of the bracket that `income` falls into. */
export function marginalRate(income: number, brackets: Bracket[]): number {
  for (const b of brackets) if (b.upTo === null || income <= b.upTo) return b.rate;
  return brackets[brackets.length - 1].rate;
}

export const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);
export const round2 = (v: number) => Math.round(v * 100) / 100;
