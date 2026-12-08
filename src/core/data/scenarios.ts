import type { Scenario } from '../engine/compare';
import type { MetroId } from './us';
import { DEFAULT_SCENARIO } from './defaults';
import { METROS } from './us';
import { CITIES, type CityId } from './cn';

// Title, summary, what the thread says and our assumptions are in the locale files under cases[slug].
export interface ForumCase {
  slug: string;
  thread: { id: number; url: string; title: string; views: number; posts: number; date: string };
  scenario: Scenario;
  /** Extra US metros to solve "US pay needed to match" for. */
  matchMetros: MetroId[];
  /** Also show the result with equity treated as listed, to show the switch. */
  showListedSwitch?: boolean;
}

const base = (us: MetroId, cn: CityId, over: Partial<Scenario>): Scenario => ({
  ...DEFAULT_SCENARIO,
  metro: us,
  usRent: METROS[us].rent,
  city: cn,
  cnRent: CITIES[cn].rentExample,
  hfRate: CITIES[cn].housingFund.defaultRate,
  bonus: 0,
  rsu: 0,
  equity: 0,
  ...over,
});

const uscf = (id: number) => `https://www.uscardforum.com/t/topic/${id}`;

export const SCENARIOS: ForumCase[] = [
  {
    slug: 'nyc-400k-vs-shanghai-1-5m',
    thread: { id: 379743, url: uscf(379743), title: '美国40万刀VS国内150万人刀', views: 7722, posts: 379, date: '2025-04-20' },
    scenario: base('nyc', 'sh', { base: 400_000, k401Match: 0, monthly: 100_000, cnBonus: 300_000 }),
    matchMetros: ['nyc', 'sj', 'sea', 'aus'],
  },
  {
    slug: 'bay-area-senior-vs-pre-ipo-options',
    thread: { id: 29400, url: uscf(29400), title: '接到了不错的国内 offer，心中却开始忐忑', views: 41146, posts: 271, date: '2021-04-21' },
    scenario: base('sj', 'bj', {
      filing: 'mfj', base: 230_000, rsu: 190_000, k401Match: 0,
      monthly: 166_667, cnBonus: 0, equity: 3_000_000, listed: false, children: 1,
    }),
    matchMetros: ['sj', 'sea'],
    showListedSwitch: true,
  },
  {
    slug: 'shanghai-1-1m-effective-tax-rate',
    thread: { id: 408197, url: uscf(408197), title: '北美回国4年 生活工作收入DP 年入100w真的可以吗', views: 12900, posts: 503, date: '2025-06-29' },
    scenario: base('sea', 'sh', {
      filing: 'mfj', base: 250_000, k401Match: 0,
      monthly: 70_000, cnBonus: 260_000, rentDeduction: false, cnRent: 0, children: 1, elderly: 3_000,
    }),
    matchMetros: ['sea', 'sj', 'nyc', 'aus'],
  },
  {
    slug: 'new-grad-150k-vs-400k-rmb',
    thread: { id: 25125, url: uscf(25125), title: '中美到手收入水平对比', views: 74369, posts: 324, date: '2021-02-25' },
    scenario: base('sea', 'bj', {
      base: 120_000, rsu: 30_000, k401: 10_000, k401Match: 5_000,
      monthly: 25_000, cnBonus: 100_000, usOther: 1_800, cnOther: 5_000,
    }),
    matchMetros: ['sea', 'sj', 'nyc', 'aus'],
  },
  {
    slug: 'beijing-700k-what-us-pay-matches',
    thread: { id: 25125, url: uscf(25125), title: '中美到手收入水平对比', views: 74369, posts: 324, date: '2021-02-25' },
    scenario: base('sj', 'bj', { base: 200_000, k401Match: 0, monthly: 45_000, cnBonus: 160_000 }),
    matchMetros: ['sj', 'sea', 'nyc', 'aus'],
  },
];
