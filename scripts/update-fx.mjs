// Pulls the latest CNY per USD noon buying rate from the Federal Reserve H.10 release
// and writes src/core/data/fx.json. Run weekly by .github/workflows/update-data.yml.
// Exits 0 without writing when the rate is unchanged, 1 on any parse problem.
import { readFile, writeFile } from 'node:fs/promises';

const SOURCE = 'https://www.federalreserve.gov/releases/h10/current/default.htm';
const out = new URL('../src/core/data/fx.json', import.meta.url);
const MONTHS = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 };

const html = await (await fetch(SOURCE, { headers: { 'user-agent': 'offercompare-data-update' } })).text();
const release = html.match(/Release Date:\s*([A-Za-z]+)\s+(\d+),\s*(\d{4})/);
const heads = [...html.matchAll(/<th id="a(\d+)">\s*([A-Z][a-z]{2})\.?\s+(\d+)\s*<\/th>/g)];
const row = html.match(/CHINA, P\.R\.[\s\S]*?<\/tr>/);
if (!release || heads.length === 0 || !row) {
  console.error('H.10 page layout changed; update scripts/update-fx.mjs');
  process.exit(1);
}
const cells = [...row[0].matchAll(/<td headers="a(\d+) [^"]*">\s*([\d.]+|ND)\s*<\/td>/g)].filter((c) => c[2] !== 'ND');
const last = cells.at(-1);
const head = last && heads.find((h) => h[1] === last[1]);
if (!last || !head) {
  console.error('No CNY observation found in the H.10 table');
  process.exit(1);
}
const relYear = Number(release[3]);
const relMonth = MONTHS[release[1].slice(0, 3)];
const month = MONTHS[head[2]];
const year = month > relMonth ? relYear - 1 : relYear;
const noon = Number(last[2]);
if (!(noon > 1 && noon < 20)) {
  console.error(`Implausible rate ${noon}`);
  process.exit(1);
}
const next = {
  rate: Math.round(noon * 100) / 100,
  noon,
  date: `${year}-${String(month).padStart(2, '0')}-${String(head[3]).padStart(2, '0')}`,
  source: SOURCE,
};
const prev = JSON.parse(await readFile(out, 'utf8'));
if (prev.date === next.date && prev.noon === next.noon) {
  console.log(`unchanged: ${next.noon} on ${next.date}`);
} else {
  await writeFile(out, JSON.stringify(next, null, 2) + '\n');
  console.log(`updated: ${prev.noon} on ${prev.date} -> ${next.noon} on ${next.date}`);
}
