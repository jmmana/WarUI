import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('catalogue shows numbers, honest status and a totals line', async ({ page }) => {
  await page.goto('/components/');
  await expect(page.getByRole('heading', { level: 1, name: 'Components' })).toBeVisible();
  const grid = page.locator('.cat-card', { hasText: 'WarGrid' }).first();
  await expect(grid.locator('.cat-no')).toHaveText('001');
  await expect(grid).toContainText('/ 1185 features');
  await expect(page.locator('.cat-card', { hasText: 'WarCopyButton' })).toContainText('Available');
  await expect(page.locator('.cat-total')).toContainText('features developed');
  expect(await page.evaluate(() => /\bM\d{2}\b/.test(document.body.innerText))).toBe(false);
  await expect(page.getByRole('radio', { name: 'Dark' })).toBeVisible();
});

test('filters by status and searches by number or name', async ({ page }) => {
  await page.goto('/components/');
  await page.getByRole('button', { name: /^Available/ }).click();
  await expect(page.locator('.cat-card:not([hidden])').first()).toContainText('Available');
  await page.getByRole('button', { name: /^All/ }).click();
  await page.getByLabel('Search by name or number').fill('001');
  await expect(page.locator('.cat-card:not([hidden])')).toHaveCount(1);
  await page.getByLabel('Search by name or number').fill('slider');
  await expect(page.locator('.cat-card:not([hidden])').first()).toContainText('WarSlider');
});

for (const width of [390, 1024, 2560]) {
  test(`no overflow or overlapping badges at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/components/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    const bad = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.cat-card')].filter((card) => {
      const box = card.getBoundingClientRect();
      return [...card.querySelectorAll<HTMLElement>('.pill, .cat-name, .cat-no, .cat-count')].some((el) => {
        const r = el.getBoundingClientRect();
        return r.right > box.right + 0.5 || r.left < box.left - 0.5;
      });
    }).length);
    expect(bad).toBe(0);
  });
}

test('catalogue has no serious axe violations in both themes', async ({ page, browserName }) => {
  test.skip(browserName === 'firefox', 'Firefox crashes in the axe scan (#1829)');
  for (const theme of ['Light', 'Dark']) {
    await page.goto('/components/');
    await page.getByRole('radio', { name: theme }).click();
    const results = await new AxeBuilder({ page }).setLegacyMode().analyze();
    expect(results.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious')).toEqual([]);
  }
});
