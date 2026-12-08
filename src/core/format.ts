// Number and money formatting shared by every UI shell. Platform-free.
import type { Lang } from './i18n';

// zh and en share US-style grouping; fr and es use their own grouping and put the symbol after.
const INTL: Record<Lang, string> = { zh: 'en-US', en: 'en-US', fr: 'fr-FR', es: 'es-ES' };
const after = (lang: Lang) => lang === 'fr' || lang === 'es';
const num = (n: number, lang: Lang, digits = 0) =>
  new Intl.NumberFormat(INTL[lang], { minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: true }).format(n);

const money = (sym: string) => (n: number, lang: Lang) => {
  const sign = n < 0 ? '-' : '';
  const v = num(Math.round(Math.abs(n)), lang);
  return after(lang) ? `${sign}${v} ${sym}` : `${sign}${sym}${v}`;
};

/** US dollars, whole: "$129,892" or "129 892 $". */
export const usd = money('$');
/** Renminbi, whole: "¥406,681" or "406 681 ¥". */
export const cny = money('¥');

/** Renminbi in the short form Chinese readers expect, "40.7 万" or "4.61 亿"; the full amount in other languages. */
export const cnyShort = (n: number, lang: Lang) => {
  if (lang !== 'zh') return cny(n, lang);
  return Math.abs(n) >= 1e8 ? `${(n / 1e8).toFixed(2)} 亿` : `${(n / 1e4).toFixed(1)} 万`;
};

/** An exchange rate: "¥4.99" or "4,99 ¥". */
export const rate = (n: number, lang: Lang) => (after(lang) ? `${num(n, lang, 2)} ¥` : `¥${num(n, lang, 2)}`);

/** A share as a percent with one decimal: "31.5%" or "31,5 %". */
export const percent = (x: number, lang: Lang) => (after(lang) ? `${num(x * 100, lang, 1)} %` : `${num(x * 100, lang, 1)}%`);

export const decimal = (x: number, lang: Lang, digits = 1) => num(x, lang, digits);
export const integer = (x: number, lang: Lang) => num(x, lang, 0);
