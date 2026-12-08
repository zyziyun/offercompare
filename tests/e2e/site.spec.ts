import { test, expect, type Page } from '@playwright/test';

const errors: string[] = [];
test.beforeEach(({ page }) => {
  errors.length = 0;
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
});
test.afterEach(() => expect(errors).toEqual([]));

const usSaved = (p: Page) => p.locator('#us-saved').innerText();
const cnSaved = (p: Page) => p.locator('#cn-saved').innerText();

test('calculator renders the default example with both savings and a break-even rate', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('回国还是留美');
  await expect(page.locator('#us-saved')).toHaveText(/\$\d/);
  await expect(page.locator('#cn-saved')).toHaveText(/万/);
  await expect(page.locator('#breakeven')).toHaveText(/¥\d+\.\d\d/);
  await expect(page.locator('#bd tbody tr')).not.toHaveCount(0);
  await expect(page.locator('details.steady')).toContainText('不含搬家当年');
});

test('editing an input updates the result and the share hash', async ({ page }) => {
  await page.goto('/');
  const before = await usSaved(page);
  expect(page.url()).not.toContain('#');
  await page.fill('#base', '300000');
  await expect(page.locator('#us-saved')).not.toHaveText(before);
  expect(page.url()).toContain('b=300000');
});

test('a share link restores the scenario', async ({ page }) => {
  await page.goto('/#m=aus&b=150000&c=sz&mo=30000&cb=0&fx=7');
  await expect(page.locator('#metro')).toHaveValue('aus');
  await expect(page.locator('#city')).toHaveValue('sz');
  await expect(page.locator('#base')).toHaveValue('150000');
  await expect(page.locator('#fx')).toHaveValue('7');
});

test('a bad share link falls back to defaults instead of breaking', async ({ page }) => {
  await page.goto('/#m=mars&c=paris&b=-5&fx=abc');
  await expect(page.locator('#metro')).toHaveValue('sj');
  await expect(page.locator('#city')).toHaveValue('bj');
  await expect(page.locator('#us-saved')).toHaveText(/\$\d/);
});

test('switching city updates rent default and housing fund options; Shanghai shows supplementary fund', async ({ page }) => {
  await page.goto('/');
  await page.selectOption('#city', 'sh');
  await expect(page.locator('#cnRent')).toHaveValue('6500');
  await expect(page.locator('#hfSupp-f')).toBeVisible();
  await expect(page.locator('#hfRate option')).toHaveCount(3);
  await page.selectOption('#city', 'hz');
  await expect(page.locator('#hfSupp-f')).toBeHidden();
  await expect(page.locator('#hfRate option')).toHaveCount(8);
});

test('switching metro moves rent to that metro’s HUD default unless the user typed their own', async ({ page }) => {
  await page.goto('/');
  await page.selectOption('#metro', 'aus');
  await expect(page.locator('#usRent')).toHaveValue('1530');
  await page.fill('#usRent', '1999');
  await page.selectOption('#metro', 'nyc');
  await expect(page.locator('#usRent')).toHaveValue('1999');
});

test('unlisted equity shows the 101号 note and costs more tax than listed', async ({ page }) => {
  await page.goto('/');
  await page.fill('#equity', '1000000');
  await page.locator('label:has(input[name=listed][value="1"])').click();
  const listed = await cnSaved(page);
  await page.locator('label:has(input[name=listed][value="0"])').click();
  await expect(page.locator('#rules')).toContainText('101号');
  const unlisted = await cnSaved(page);
  expect(parseFloat(unlisted)).toBeLessThan(parseFloat(listed));
});

test('zero inputs do not produce NaN', async ({ page }) => {
  await page.goto('/');
  for (const id of ['base', 'bonus', 'rsu', 'monthly', 'cnBonus']) await page.fill(`#${id}`, '0');
  await expect(page.locator('body')).not.toContainText('NaN');
  await expect(page.locator('#breakeven')).toHaveText(/无法计算|¥/);
});

test('English page works and links back to Chinese', async ({ page }) => {
  await page.goto('/en/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('#res-h')).toHaveText('What you keep in a year');
  await page.fill('#base', '210000');
  await page.click('a.lang');
  await expect(page).toHaveURL(/\/#.*b=210000/);
  await expect(page.locator('#base')).toHaveValue('210000');
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
});

test('all scenario pages render with numbers and an open-in-calculator link that carries the case', async ({ page }) => {
  await page.goto('/scenarios/');
  const links = await page.locator('.scen-list a').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).getAttribute('href')));
  expect(links.length).toBe(5);
  for (const href of links) {
    await page.goto(href!);
    await expect(page.locator('.hero .v').first()).toHaveText(/\$\d/);
    await expect(page.locator('a[href*="uscardforum.com/t/topic/"]').first()).toBeVisible();
  }
  await page.goto('/scenarios/nyc-400k-vs-shanghai-1-5m/');
  await page.click('[data-scenario]');
  await expect(page.locator('#metro')).toHaveValue('nyc');
  await expect(page.locator('#city')).toHaveValue('sh');
});

test('sources page lists official sources for both countries', async ({ page }) => {
  await page.goto('/sources/');
  await expect(page.locator('a[href*="irs.gov"]').first()).toBeVisible();
  await expect(page.locator('a[href*="gov.cn"]').first()).toBeVisible();
  await expect(page.locator('a[href*="huduser.gov"]')).toBeVisible();
});

test('SEO basics: canonical, hreflang, OG image and JSON-LD', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', 'https://huiguo-or-liumei.vercel.app/');
  await expect(page.locator('link[hreflang=en]')).toHaveAttribute('href', 'https://huiguo-or-liumei.vercel.app/en/');
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /og\.png$/);
  expect(await page.locator('script[type="application/ld+json"]').count()).toBeGreaterThan(0);
});

test('readability: body text and tap targets meet the size bar', async ({ page }, info) => {
  await page.goto('/');
  const mobile = info.project.name === 'mobile';
  const body = await page.evaluate(() => parseFloat(getComputedStyle(document.body).fontSize));
  expect(body).toBeGreaterThanOrEqual(mobile ? 17 : 18);
  const small = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('main input[type=number], main select, main button, .seg label, header nav a')]
      .filter((el) => el.offsetParent !== null)
      .map((el) => ({ el: el.id || el.textContent?.trim().slice(0, 20), h: el.getBoundingClientRect().height }))
      .filter((x) => x.h < 47.5),
  );
  expect(small).toEqual([]);
});

test('404 page', async ({ page }) => {
  page.removeAllListeners('console');
  const r = await page.goto('/no-such-page/');
  expect(r?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('没有这个页面');
});
