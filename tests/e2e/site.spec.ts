import { test, expect, type Page } from '@playwright/test';
import { fr } from '../../src/core/i18n/fr';

const LANGS = ['zh', 'en', 'fr', 'es'] as const;
const errors: string[] = [];
test.beforeEach(({ page }) => {
  errors.length = 0;
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && !m.text().includes('404') && errors.push(m.text()));
});
test.afterEach(() => expect(errors).toEqual([]));

const usSaved = (p: Page) => p.locator('#us-saved').innerText();
const cnSaved = (p: Page) => p.locator('#cn-saved').innerText();

test('calculator renders the default example with both savings, a break-even rate and the steady-year note', async ({ page }) => {
  await page.goto('/zh/');
  await expect(page.locator('h1')).toContainText('回国还是留美');
  await expect(page.locator('#us-saved')).toHaveText(/\$\d/);
  await expect(page.locator('#cn-saved')).toHaveText(/万/);
  await expect(page.locator('#breakeven')).toHaveText(/¥\d+\.\d\d/);
  await expect(page.locator('#bd-us .line')).not.toHaveCount(0);
  await expect(page.locator('#bd tbody tr')).toHaveCount(6);
  // The steady-state limit is visible in the result panel, not folded away.
  await expect(page.locator('.results .steady')).toBeVisible();
  await expect(page.locator('.results .steady')).toContainText('不含搬家当年');
  // No filler zero cells: the China list never shows a US line and vice versa.
  await expect(page.locator('#bd-cn')).not.toContainText('联邦');
  await expect(page.locator('#bars .bar')).toHaveCount(2);
});

test('editing an input updates the result and the share hash', async ({ page }) => {
  await page.goto('/zh/');
  expect(page.url()).not.toContain('#');
  const before = await usSaved(page);
  await page.fill('#base', '300000');
  await expect(page.locator('#us-saved')).not.toHaveText(before);
  expect(page.url()).toContain('b=300000');
});

test('a share link restores the scenario', async ({ page }) => {
  await page.goto('/en/#m=aus&b=150000&c=sz&mo=30000&cb=0&fx=7');
  await expect(page.locator('#metro')).toHaveValue('aus');
  await expect(page.locator('#city')).toHaveValue('sz');
  await expect(page.locator('#base')).toHaveValue('150000');
  await expect(page.locator('#fx')).toHaveValue('7');
  await expect(page.locator('#verdict')).toContainText('At your rate of 7.00');
  // Shenzhen shows its derived-base caveat under the city picker.
  await expect(page.locator('#city-hint')).toContainText('derived');
});

test('a bad share link falls back to defaults instead of breaking', async ({ page }) => {
  await page.goto('/zh/#m=mars&c=paris&b=-5&fx=abc');
  await expect(page.locator('#metro')).toHaveValue('sj');
  await expect(page.locator('#city')).toHaveValue('bj');
  await expect(page.locator('#us-saved')).toHaveText(/\$\d/);
});

test('negative numbers and an out-of-range rate are flagged, not silently replaced', async ({ page }) => {
  await page.goto('/zh/');
  await page.fill('#base', '-100');
  await expect(page.locator('#base')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#base-err')).toContainText('0 或更大');
  await page.fill('#fx', '0');
  await expect(page.locator('#fx-err')).toContainText('1 到 20');
  await expect(page.locator('#verdict')).toContainText('按市场汇率');
  await page.fill('#base', '200000');
  await expect(page.locator('#base-err')).toBeEmpty();
});

test('a 401(k) above the limit says it is capped', async ({ page }) => {
  await page.goto('/en/');
  await page.fill('#k401', '40000');
  await expect(page.locator('#k401-hint')).toContainText('Above the 2026 limit');
});

test('switching city updates rent default and housing fund options; Shanghai shows supplementary fund', async ({ page }) => {
  await page.goto('/zh/');
  await page.selectOption('#city', 'sh');
  await expect(page.locator('#cnRent')).toHaveValue('6500');
  await expect(page.locator('#hfSupp-f')).toBeVisible();
  await expect(page.locator('#hfRate option')).toHaveCount(3);
  await expect(page.locator('#city-hint')).toContainText('2026-07');
  await page.selectOption('#city', 'hz');
  await expect(page.locator('#hfSupp-f')).toBeHidden();
  await expect(page.locator('#hfRate option')).toHaveCount(8);
});

test('switching metro moves rent to that metro’s HUD default unless the user typed their own', async ({ page }) => {
  await page.goto('/zh/');
  await page.selectOption('#metro', 'aus');
  await expect(page.locator('#usRent')).toHaveValue('1530');
  await page.fill('#usRent', '1999');
  await page.selectOption('#metro', 'nyc');
  await expect(page.locator('#usRent')).toHaveValue('1999');
});

test('unlisted equity shows the 101号 note and costs more tax than listed', async ({ page }) => {
  await page.goto('/zh/');
  await page.fill('#equity', '1000000');
  await page.locator('label:has(input[name=listed][value="1"])').click();
  const listed = await cnSaved(page);
  await page.locator('label:has(input[name=listed][value="0"])').click();
  await expect(page.locator('#rules')).toContainText('101号');
  const unlisted = await cnSaved(page);
  expect(parseFloat(unlisted)).toBeLessThan(parseFloat(listed));
});

test('zero inputs do not produce NaN, and huge amounts read in 亿', async ({ page }) => {
  await page.goto('/zh/');
  for (const id of ['base', 'bonus', 'rsu', 'monthly', 'cnBonus']) await page.fill(`#${id}`, '0');
  await expect(page.locator('body')).not.toContainText('NaN');
  await expect(page.locator('#breakeven')).toHaveText(/无法计算|¥/);
  await page.fill('#monthly', '50000000');
  await expect(page.locator('#cn-saved')).toHaveText(/亿/);
});

for (const lang of LANGS) {
  test(`${lang}: every page renders with no missing strings`, async ({ page }) => {
    for (const path of ['/', '/scenarios/', '/scenarios/nyc-400k-vs-shanghai-1-5m/', '/sources/', '/about/', '/privacy/']) {
      await page.goto(`/${lang}${path}`);
      await expect(page.locator('html')).toHaveAttribute('lang', lang === 'zh' ? 'zh-CN' : lang);
      const text = await page.locator('body').innerText();
      expect(text, path).not.toMatch(/undefined|NaN|\{[a-z]+\}/);
      // Our own copy has no em dashes. The sources table quotes official titles verbatim, so it is left out.
      const own = await page.evaluate(() => {
        const b = document.body.cloneNode(true) as HTMLElement;
        b.querySelectorAll('table.src').forEach((t) => t.remove());
        return b.innerText;
      });
      expect(own, path).not.toContain('—');
    }
  });
}

test('language switcher keeps the page and the scenario, and remembers the choice', async ({ page, context }) => {
  await page.goto('/zh/scenarios/');
  await page.locator('details.langs summary').click();
  await page.locator('details.langs a[data-lang="fr"]').click();
  await expect(page).toHaveURL(/\/fr\/scenarios\/$/);
  await expect(page.locator('h1')).toHaveText(fr.scenariosTitle);
  const cookies = await context.cookies();
  expect(cookies.find((c) => c.name === 'oc_lang')?.value).toBe('fr');
  await page.goto('/en/');
  await page.fill('#base', '210000');
  await page.locator('details.langs summary').click();
  await page.locator('details.langs a[data-lang="es"]').click();
  await expect(page).toHaveURL(/\/es\/#.*b=210000/);
  await expect(page.locator('#base')).toHaveValue('210000');
  // The bare domain now goes to the remembered language.
  await page.goto('/');
  await expect(page).toHaveURL(/\/es\/$/);
});

test.describe('bare domain picks a language from the browser', () => {
  test.use({ locale: 'fr-FR' });
  test('French browser lands on /fr/', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/fr\/$/);
  });
});
test.describe('unknown browser language falls back to English', () => {
  test.use({ locale: 'de-DE' });
  test('German browser lands on /en/', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/en\/$/);
  });
});

test('all scenario pages render with numbers and an open-in-calculator link that carries the case', async ({ page }) => {
  await page.goto('/zh/scenarios/');
  const links = await page.locator('.scen-list a').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).getAttribute('href')));
  expect(links.length).toBe(5);
  for (const href of links) {
    await page.goto(href!);
    await expect(page.locator('.hero .v').first()).toHaveText(/\$\d/);
    await expect(page.locator('.results .steady')).toBeVisible();
    await expect(page.locator('a[href*="uscardforum.com/t/topic/"]').first()).toBeVisible();
  }
  await page.goto('/zh/scenarios/nyc-400k-vs-shanghai-1-5m/');
  await page.click('[data-scenario]');
  await expect(page.locator('#metro')).toHaveValue('nyc');
  await expect(page.locator('#city')).toHaveValue('sh');
});

test('sources page lists official sources, the exceptions and a working repo link', async ({ page }) => {
  await page.goto('/en/sources/');
  await expect(page.locator('a[href*="irs.gov"]').first()).toBeVisible();
  await expect(page.locator('a[href*="gov.cn"]').first()).toBeVisible();
  await expect(page.locator('a[href*="huduser.gov"]')).toBeVisible();
  await expect(page.locator('#exceptions + ul li')).toHaveCount(3);
  await expect(page.locator('a[href*="github.com/zyziyun/offercompare/tree/master/src/core/data"]')).toBeVisible();
});

test('SEO: canonical, hreflang for four locales plus x-default, OG image and JSON-LD', async ({ page }) => {
  await page.goto('/fr/about/');
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', 'https://huiguo-or-liumei.pages.dev/fr/about/');
  for (const [tag, l] of [['zh-CN', 'zh'], ['en', 'en'], ['fr', 'fr'], ['es', 'es']]) {
    await expect(page.locator(`link[hreflang="${tag}"]`)).toHaveAttribute('href', `https://huiguo-or-liumei.pages.dev/${l}/about/`);
  }
  await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute('href', 'https://huiguo-or-liumei.pages.dev/en/about/');
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /og-fr\.png$/);
  await page.goto('/es/');
  expect(await page.locator('script[type="application/ld+json"]').count()).toBeGreaterThan(0);
});

test('readability: no visible text under the size bar, and every control and standalone link is 48px tall', async ({ page }, info) => {
  const mobile = info.project.name === 'mobile';
  const min = mobile ? 17 : 18;
  for (const path of ['/zh/', '/en/', '/fr/scenarios/nyc-400k-vs-shanghai-1-5m/', '/es/sources/', '/en/about/']) {
    await page.goto(path);
    const small = await page.evaluate((min) => {
      const out: string[] = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode as Text;
        const el = node.parentElement!;
        if (!node.textContent!.trim() || el.closest('.sr, script, style')) continue;
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0 || getComputedStyle(el).visibility === 'hidden') continue;
        const size = parseFloat(getComputedStyle(el).fontSize);
        if (size < min - 0.05) out.push(`${size}px "${node.textContent!.trim().slice(0, 30)}"`);
      }
      return out;
    }, min);
    expect(small, path).toEqual([]);
    const short = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('main input[type=number], main select, button, .seg label, header nav a, details summary, .standalone, .footer-links a, .btn, .langs summary')]
        .filter((el) => el.offsetParent !== null)
        .map((el) => ({ el: el.id || el.textContent?.trim().slice(0, 24), h: Math.round(el.getBoundingClientRect().height) }))
        .filter((x) => x.h < 48),
    );
    expect(short, path).toEqual([]);
  }
});

test('no sideways scroll on a phone', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile');
  await page.setViewportSize({ width: 375, height: 800 });
  const paths = ['/', '/scenarios/', '/scenarios/nyc-400k-vs-shanghai-1-5m/', '/scenarios/bay-area-senior-vs-pre-ipo-options/', '/sources/', '/about/'];
  for (const l of LANGS) for (const p of paths) {
    await page.goto(`/${l}${p}`);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(over, `${l}${p}`).toBeLessThanOrEqual(0);
  }
  await page.goto('/en/sources/');
  expect(await page.evaluate(() => document.documentElement.scrollHeight), 'sources height').toBeLessThan(30000);
});

test('404 page', async ({ page }) => {
  const r = await page.goto('/no-such-page/');
  expect(r?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('Page not found');
  await expect(page.locator('.lang-pick a')).toHaveCount(4);
});

test.describe('follow-on-X card', () => {
  test('hidden on load, shown after the visitor changes an input, links to the X profile', async ({ page }) => {
    await page.goto('/zh/');
    await page.waitForTimeout(1500);
    await expect(page.locator('#xcard')).toBeHidden();
    await page.fill('#base', '300000');
    await expect(page.locator('#xcard')).toBeVisible({ timeout: 8000 });
    const a = page.locator('#xcard [data-xfollow]');
    await expect(a).toHaveAttribute('href', 'https://x.com/Wendy_YunZi');
    await expect(a).toHaveAttribute('target', '_blank');
    await expect(a).toHaveAttribute('rel', /noopener/);
    await expect(a).toContainText('Follow @Wendy_YunZi');
  });

  test('scenario page shows it after scrolling past the breakdown', async ({ page }) => {
    await page.goto('/en/scenarios/nyc-400k-vs-shanghai-1-5m/');
    await expect(page.locator('#xcard')).toBeHidden();
    await page.locator('#scen-bd').scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, 400);
    await expect(page.locator('#xcard')).toBeVisible({ timeout: 8000 });
    await expect(page.locator('#xcard h2')).toHaveText('One less 2am spreadsheet.');
  });

  test('dismissing it keeps it hidden after reload, and Esc closes it', async ({ page }) => {
    await page.goto('/zh/');
    await page.fill('#base', '300000');
    await expect(page.locator('#xcard')).toBeVisible({ timeout: 8000 });
    await page.keyboard.press('Escape');
    await expect(page.locator('#xcard')).toBeHidden();
    expect(await page.evaluate(() => localStorage.getItem('xcard:dismissed'))).toBe('1');
    await page.reload();
    await page.fill('#base', '310000');
    await page.waitForTimeout(5000);
    await expect(page.locator('#xcard')).toBeHidden();
  });

  test('the close button dismisses it', async ({ page }) => {
    await page.goto('/fr/');
    await page.fill('#base', '300000');
    await expect(page.locator('#xcard')).toBeVisible({ timeout: 8000 });
    await page.locator('#xcard [data-xclose]').click();
    await expect(page.locator('#xcard')).toBeHidden();
    expect(await page.evaluate(() => localStorage.getItem('xcard:dismissed'))).toBe('1');
  });
});
