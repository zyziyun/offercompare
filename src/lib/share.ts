import type { Scenario } from './compare';

// Short keys keep share links readable.
const KEYS: Record<keyof Scenario, string> = {
  metro: 'm', filing: 'f', base: 'b', bonus: 'bo', rsu: 'r', k401: 'k', k401Match: 'km', pretaxHealth: 'h',
  usRent: 'ur', usOther: 'uo', city: 'c', monthly: 'mo', cnBonus: 'cb', equity: 'e', listed: 'l',
  socialBase: 'sb', hfRate: 'hf', hfSupp: 'hs', rentDeduction: 'rd', children: 'ch', elderly: 'el',
  cnRent: 'cr', cnOther: 'co', fx: 'fx',
};
const STRING_KEYS = new Set<keyof Scenario>(['metro', 'filing', 'city', 'socialBase']);
const BOOL_KEYS = new Set<keyof Scenario>(['listed', 'rentDeduction']);

export function encodeScenario(s: Scenario): string {
  const p = new URLSearchParams();
  for (const [k, short] of Object.entries(KEYS) as [keyof Scenario, string][]) {
    const v = s[k];
    p.set(short, typeof v === 'boolean' ? (v ? '1' : '0') : String(v));
  }
  return p.toString();
}

export function decodeScenario(hash: string): Partial<Scenario> | null {
  if (!hash || !hash.includes('=')) return null;
  const p = new URLSearchParams(hash);
  const out: Record<string, unknown> = {};
  for (const [k, short] of Object.entries(KEYS) as [keyof Scenario, string][]) {
    const raw = p.get(short);
    if (raw === null) continue;
    if (STRING_KEYS.has(k)) out[k] = raw;
    else if (BOOL_KEYS.has(k)) out[k] = raw === '1';
    else {
      const n = Number(raw);
      if (Number.isFinite(n) && n >= 0) out[k] = n;
    }
  }
  return Object.keys(out).length ? (out as Partial<Scenario>) : null;
}
