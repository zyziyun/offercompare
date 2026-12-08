// Design tokens: the only place colors are chosen. Every value is a step from Radix Colors
// (https://www.radix-ui.com/colors), read from the @radix-ui/colors package: gray neutral,
// blue brand, red, amber and green for semantics. Platform-free, so a mini program shell can
// map the same names to its own style system. tests/unit/tokens.test.ts checks WCAG contrast.
import { gray, blue, red, amber, green } from '@radix-ui/colors';

export const tokens = {
  bg: gray.gray2,
  surface: '#ffffff',
  surface2: gray.gray3,
  line: gray.gray6,
  lineStrong: gray.gray9,
  ink: gray.gray12,
  muted: gray.gray11,
  brand: blue.blue11,
  brandSoft: blue.blue2,
  /** Header bar and the answer panel. */
  navy: blue.blue12,
  onNavy: '#ffffff',
  onNavyMuted: blue.blue4,
  navyLine: blue.blue8,
  navyRule: blue.blue9,
  us: blue.blue11,
  usSoft: blue.blue3,
  cn: red.red11,
  cnSoft: red.red3,
  ok: green.green12,
  okSoft: green.green3,
  warnInk: amber.amber12,
  warnSoft: amber.amber3,
  warnLine: amber.amber7,
  focus: blue.blue10,
  focusOnNavy: amber.amber9,
  /** Segments of the where-the-money-goes bar. */
  barTax: gray.gray12,
  barPayroll: gray.gray9,
  barLiving: amber.amber11,
  barSaved: green.green10,
} as const;

export type TokenName = keyof typeof tokens;

/** CSS custom properties for web shells: bg -> --bg, lineStrong -> --line-strong. */
export const cssVars = () =>
  Object.entries(tokens)
    .map(([k, v]) => `--${k.replace(/[A-Z0-9]/g, (c) => '-' + c.toLowerCase())}:${v}`)
    .join(';');

/** Text and background pairs the UI actually uses, with the WCAG minimum each must meet. */
export const contrastPairs: [TokenName, TokenName, number][] = [
  ['ink', 'bg', 4.5],
  ['ink', 'surface', 4.5],
  ['muted', 'surface', 4.5],
  ['muted', 'bg', 4.5],
  ['muted', 'surface2', 4.5],
  ['brand', 'surface', 4.5],
  ['brand', 'brandSoft', 4.5],
  ['onNavy', 'navy', 4.5],
  ['onNavyMuted', 'navy', 4.5],
  ['ok', 'okSoft', 4.5],
  ['warnInk', 'warnSoft', 4.5],
  ['cn', 'surface', 4.5],
  ['us', 'surface', 4.5],
  ['surface', 'brand', 4.5],
  ['navy', 'surface', 4.5],
  ['lineStrong', 'surface', 3],
  ['focus', 'surface', 3],
  ['focusOnNavy', 'navy', 3],
  ['barTax', 'surface', 3],
  ['barPayroll', 'surface', 3],
  ['barLiving', 'surface', 3],
  ['barSaved', 'surface', 3],
];

const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
};

export const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
