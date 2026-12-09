import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('autofilter in exported excel sheets', async ({ page, browserName }) => {
  await page.goto('/components/grid/GRID-A20-F51/');
  const result = page.getByRole('status', { name: 'Autofilter result' });
  await page.getByRole('button', { name: 'Export with filters' }).click();
  await expect(result).toContainText('Autofilter A1:K501; skipped filters: none');
  await page.getByLabel('Multi-level header').check();
  await page.getByLabel('Apply grid filters').check();
  await page.getByRole('button', { name: 'Export with filters' }).click();
  await expect(result).toContainText('Autofilter A2:K502; skipped filters: age');
  await page.getByLabel('Native table too').check();
  await page.getByRole('button', { name: 'Export with filters' }).click();
  await expect(result).toContainText('Table filters only');
  if (browserName === 'firefox') return;
  expect(
    (await new AxeBuilder({ page }).setLegacyMode().analyze()).violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    ),
  ).toEqual([]);
});
