import type { Scenario } from '../lib/compare';
import type { MetroId } from './us';
import { DEFAULT_SCENARIO } from './defaults';
import { METROS } from './us';
import { CITIES, type CityId } from './cn';

type L = { zh: string; en: string };

export interface ForumCase {
  slug: string;
  title: L;
  summary: L;
  thread: { id: number; url: string; title: string; views: number; posts: number; date: string };
  /** What the thread itself says, paraphrased, with the post number. */
  given: L[];
  /** Numbers we had to assume, shown as assumptions on the page. */
  assumed: L[];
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
    title: { zh: '纽约 40 万刀 vs 上海 150 万人民币', en: 'NYC $400k vs Shanghai ¥1.5M' },
    summary: {
      zh: '楼主说按实际汇率回国收入减半，按购买力 3:1 又不一样。先把两边到手算清楚。',
      en: 'At the market rate the pay halves; at "3 to 1 purchasing power" it does not. First, the take-home.',
    },
    thread: { id: 379743, url: uscf(379743), title: '美国40万刀VS国内150万人刀', views: 7722, posts: 379, date: '2025-04-20' },
    given: [
      { zh: '美国税前 40 万刀，纽约市旁边，楼主 1 楼', en: 'US $400k pre-tax, near New York City, post 1' },
      { zh: '国内税前 150 万人民币，上海旁边，楼主 1 楼', en: 'China ¥1.5M pre-tax, near Shanghai, post 1' },
      { zh: '楼主引用网上说法：购买力大约 3:1', en: 'The OP cites the common "3 to 1 purchasing power" claim' },
    ],
    assumed: [
      { zh: '美国按纽约市居民算，要交市税；住新泽西的话不交纽约市税，州税也不同', en: 'NYC resident, so city tax applies. Living in New Jersey would change both' },
      { zh: '美国 40 万全部按工资算，base、奖金和 RSU 怎么拆不影响美国的税', en: 'All $400k as wages. How it splits into base, bonus and RSUs does not change US tax' },
      { zh: '国内拆成月薪 10 万乘 12，加 30 万年终奖', en: 'China split as ¥100k a month for 12 months plus a ¥300k bonus' },
      { zh: '单身，401(k) 存满，无公司匹配；两边其他开销用默认示例值', en: 'Single, 401(k) maxed, no match; other spending uses the example defaults' },
    ],
    scenario: base('nyc', 'sh', { base: 400_000, k401Match: 0, monthly: 100_000, cnBonus: 300_000 }),
    matchMetros: ['nyc', 'sj', 'sea', 'aus'],
  },
  {
    slug: 'bay-area-senior-vs-pre-ipo-options',
    title: { zh: '湾区 L6 回国拿 pre-IPO：base 200 万加每年 300 万期权', en: 'Bay Area senior takes a pre-IPO China offer: ¥2M base plus ¥3M a year in options' },
    summary: {
      zh: '未上市公司的期权不能用上市公司股权激励的单独计税公式。同样 300 万，税差多少。',
      en: 'Unlisted options do not get the listed-company separate formula. On the same ¥3M, the difference is large.',
    },
    thread: { id: 29400, url: uscf(29400), title: '接到了不错的国内 offer，心中却开始忐忑', views: 41146, posts: 271, date: '2021-04-21' },
    given: [
      { zh: '湾区做到 6 级，楼主 1 楼', en: 'Level 6 in the Bay Area, post 1' },
      { zh: '国内 pre-IPO 公司，base 接近 200 万人民币，楼主 1 楼', en: 'Pre-IPO China company, base close to ¥2M, post 1' },
      { zh: '期权按当时估值每年超过 300 万，楼主 1 楼', en: 'Options worth over ¥3M a year at the current valuation, post 1' },
      { zh: '16 楼提醒：股票和 base 合并报税，超过 96 万应纳税所得额的部分是 45%', en: 'Post 16 warns that equity and base are taxed together, at 45% above ¥960k of taxable income' },
    ],
    assumed: [
      { zh: '帖子没给美国收入。这里假设湾区 6 级总包 42 万刀：base 23 万，RSU 19 万', en: 'The thread gives no US pay. We assume a Bay Area L6 package of $420k: $230k base, $190k RSUs' },
      { zh: '城市假设北京；200 万 base 按月薪 166,667 乘 12，无年终奖', en: 'City assumed Beijing. ¥2M base as ¥166,667 a month for 12 months, no bonus' },
      { zh: '期权按每年行权 300 万的收入算，行权价忽略不计', en: 'Options as ¥3M of income per year, exercise price ignored' },
      { zh: '已婚合并申报，配偶无收入，有一个孩子', en: 'Married filing jointly with no spouse income, one child' },
    ],
    scenario: base('sj', 'bj', {
      filing: 'mfj', base: 230_000, rsu: 190_000, k401Match: 0,
      monthly: 166_667, cnBonus: 0, equity: 3_000_000, listed: false, children: 1,
    }),
    matchMetros: ['sj', 'sea'],
    showListedSwitch: true,
  },
  {
    slug: 'shanghai-1-1m-effective-tax-rate',
    title: { zh: '上海年入 110 万，综合税率真的只有 15% 到 20% 吗', en: 'Shanghai ¥1.1M a year: is the tax rate really 15% to 20%?' },
    summary: {
      zh: '回国 4 年的楼主说用尽抵扣后到手综合税率 15% 到 20%。按标准情况算一遍，再看在美国要拿多少才攒得一样多。',
      en: 'A returnee says the all-in tax rate is 15% to 20% after every deduction. We check the standard case, then solve for the US pay that saves the same.',
    },
    thread: { id: 408197, url: uscf(408197), title: '北美回国4年 生活工作收入DP 年入100w真的可以吗', views: 12900, posts: 503, date: '2025-06-29' },
    given: [
      { zh: '坐标上海，外企 global transfer，楼主 1 楼', en: 'Shanghai, foreign company, global transfer, post 1' },
      { zh: '去年税前 110 万出头，用了所有能用的抵扣后实际综合税率 15% 到 20%，5 楼引用', en: 'Last year just over ¥1.1M pre-tax, 15% to 20% all-in after every deduction, quoted in post 5' },
    ],
    assumed: [
      { zh: '拆成月薪 7 万乘 12，加 26 万年终奖', en: 'Split as ¥70k a month for 12 months plus a ¥260k bonus' },
      { zh: '有房贷不租房，所以不算房租扣除，房租填 0；有一个孩子，赡养老人每月 3,000', en: 'Owns with a mortgage, so no rent and no rent deduction. One child, ¥3,000 a month elderly support' },
      { zh: '美国一侧假设西雅图，用来求同样攒钱需要的年薪', en: 'The US side assumes Seattle, used to solve for the pay that saves the same' },
    ],
    scenario: base('sea', 'sh', {
      filing: 'mfj', base: 250_000, k401Match: 0,
      monthly: 70_000, cnBonus: 260_000, rentDeduction: false, cnRent: 0, children: 1, elderly: 3_000,
    }),
    matchMetros: ['sea', 'sj', 'nyc', 'aus'],
  },
  {
    slug: 'new-grad-150k-vs-400k-rmb',
    title: { zh: '应届生：美国 15 万刀 vs 国内 40 万人民币', en: 'New grad: $150k in the US vs ¥400k in China' },
    summary: {
      zh: '美卡老帖里的说法：美国应届拿 15 万刀不难，国内应届 40 万就算多。按到手和房租比一次。',
      en: 'An old forum claim: $150k is easy for a US new grad, ¥400k is a lot in China. Compare them after tax and rent.',
    },
    thread: { id: 25125, url: uscf(25125), title: '中美到手收入水平对比', views: 74369, posts: 324, date: '2021-02-25' },
    given: [
      { zh: '美国拿 15 万，算上 sign-on 和股票应届也能到，2 楼', en: '$150k in the US, reachable for a new grad with sign-on and stock, post 2' },
      { zh: '国内给应届 40 万就算多的了，2 楼', en: '¥400k is already high for a China new grad, post 2' },
    ],
    assumed: [
      { zh: '美国假设西雅图，base 12 万加每年 3 万 RSU；sign-on 不算，因为只有第一年', en: 'US assumed Seattle, $120k base plus $30k RSUs a year. Sign-on left out, since it is first-year only' },
      { zh: '国内假设北京，月薪 25,000 乘 12，加 10 万年终奖', en: 'China assumed Beijing, ¥25,000 a month for 12 months plus a ¥100k bonus' },
      { zh: '401(k) 存 1 万，公司匹配 5,000', en: '$10k into the 401(k), $5k match' },
    ],
    scenario: base('sea', 'bj', {
      base: 120_000, rsu: 30_000, k401: 10_000, k401Match: 5_000,
      monthly: 25_000, cnBonus: 100_000, usOther: 1_800, cnOther: 5_000,
    }),
    matchMetros: ['sea', 'sj', 'nyc', 'aus'],
  },
  {
    slug: 'beijing-700k-what-us-pay-matches',
    title: { zh: '国内 70 万能让人回去吗：北京 70 万对应美国多少', en: 'Would ¥700k bring people back? What US pay matches ¥700k in Beijing' },
    summary: {
      zh: '老帖里有人说国内有 70 万薪水，不少人会回去。算出在湾区、西雅图、纽约、奥斯汀要拿多少才攒得一样多。',
      en: 'One reply says many would move back for ¥700k. We solve for the US pay that saves the same in the Bay Area, Seattle, New York and Austin.',
    },
    thread: { id: 25125, url: uscf(25125), title: '中美到手收入水平对比', views: 74369, posts: 324, date: '2021-02-25' },
    given: [
      { zh: '国内有 70 万人民币薪水，相信不少人会回去，5 楼', en: 'With ¥700k pay in China, many would move back, post 5' },
      { zh: '楼主对比的是北京和美国，1 楼', en: 'The OP compared Beijing with the US, post 1' },
    ],
    assumed: [
      { zh: '70 万拆成月薪 45,000 乘 12，加 16 万年终奖', en: '¥700k split as ¥45,000 a month for 12 months plus a ¥160k bonus' },
      { zh: '美国一侧先放南湾 20 万刀，页面下方解出各城市的打平年薪', en: 'The US side starts at $200k in the South Bay; the page solves the matching pay per city' },
    ],
    scenario: base('sj', 'bj', { base: 200_000, k401Match: 0, monthly: 45_000, cnBonus: 160_000 }),
    matchMetros: ['sj', 'sea', 'nyc', 'aus'],
  },
];
