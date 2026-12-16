import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const url = (id: string) =>
  `http://127.0.0.1:4321/components/result-page/${id}/`;

test('RESU-A09-F07 has no axe violations', async ({ page }) => {
  await page.goto(url('RESU-A09-F07'));
  await expect(page.locator('war-result-page')).toHaveCount(13);
  const results = await new AxeBuilder({ page })
    .include('war-result-page')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(results.violations).toEqual([]);
});

test('RESU-A09-F10 passes its self check', async ({ page }) => {
  await page.goto(url('RESU-A09-F10'));
  const log = page.getByRole('log').filter({ hasText: 'styled layout' });
  await expect(log).toContainText('styled layout: pass');
  await expect(log).not.toContainText('FAIL');
});

test('RESU-A09-F12 recipe works', async ({ page }) => {
  await page.goto(url('RESU-A09-F12'));
  const result = page.locator('war-result-page');
  await result.getByRole('button', { name: 'Retry' }).click();
  await expect(result.getByRole('heading', { name: 'Loaded' })).toBeVisible();
});

test('variant and status styles apply', async ({ page }) => {
  await page.goto(url('RESU-A07-F01'));
  const base = page.locator('war-result-page [part="base"]');
  await expect(base).toHaveCSS('flex-direction', 'row');
  await expect(base).toHaveCSS('border-right-width', '4px');
});

test('status color follows the instance theme', async ({ page }) => {
  await page.goto(url('RESU-A06-F02'));
  // dark success token, not the light one inherited from the page
  await expect(page.locator('war-result-page [part="icon"]')).toHaveCSS(
    'color',
    'rgb(134, 239, 172)',
  );
});

test('RESU-A08-F09 lists the manifest attributes and events', async ({
  page,
}) => {
  await page.goto(url('RESU-A08-F09'));
  const log = page.getByRole('log').filter({ hasText: 'events:' });
  await expect(log).toContainText('attributes: status, preset, heading');
  await expect(log).toContainText('events: war-action, war-status-change');
});
