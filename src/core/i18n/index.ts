// Locale registry, routing helpers and placeholder filling. Platform-free: no DOM, no framework.
import { zh, type Messages } from './zh';
import { en } from './en';
import { fr } from './fr';
import { es } from './es';

export type { Messages };
export const LANGS = ['zh', 'en', 'fr', 'es'] as const;
export type Lang = (typeof LANGS)[number];
export const FALLBACK: Lang = 'en';
/** BCP 47 tags for html lang and hreflang. */
export const TAG: Record<Lang, string> = { zh: 'zh-CN', en: 'en', fr: 'fr', es: 'es' };
export const OG_LOCALE: Record<Lang, string> = { zh: 'zh_CN', en: 'en_US', fr: 'fr_FR', es: 'es_ES' };
/** Cookie that remembers the visitor's language choice. */
export const LANG_COOKIE = 'oc_lang';

const ALL: Record<Lang, Messages> = { zh, en, fr, es };
export const t = (lang: Lang): Messages => ALL[lang];
export const isLang = (x: unknown): x is Lang => typeof x === 'string' && (LANGS as readonly string[]).includes(x);

/** Every page lives under its locale prefix: /zh/, /en/, /fr/, /es/. */
export const href = (lang: Lang, path: string) => `/${lang}${path}`;

/** Fill {name} placeholders. */
export const fill = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));

/** Pick a locale from Accept-Language parts or navigator.languages, in order of preference. */
export function pickLang(prefs: readonly string[]): Lang {
  for (const p of prefs) {
    const base = p.trim().toLowerCase().split(/[-_;]/)[0];
    if (isLang(base)) return base;
  }
  return FALLBACK;
}
