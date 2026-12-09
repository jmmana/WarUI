import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('master-detail export', async ({ page, browserName }) => {
  await page.goto('/components/grid/GRID-A20-F35/');
  const result = page.getByRole('status', { name: 'Details result' });
  await page.getByRole('button', { name: 'Export with details' }).click();
  await expect(result).toContainText('inline: 21 outlined detail rows; sheets: 1');
  await page.getByLabel('Expanded only').check();
  await page.getByRole('button', { name: 'Export with details' }).click();
  await expect(result).toContainText('inline: 12 outlined detail rows');
  await page.getByLabel('Mode').selectOption('sheets');
  await page.getByLabel('Expanded only').uncheck();
  await page.getByRole('button', { name: 'Export with details' }).click();
  await expect(result).toContainText('sheets: 8');
  await expect(page.locator('pre[aria-label="Workbook sheets"]')).toContainText('Orders of');
  if (browserName === 'firefox') return;
  expect(
    (await new AxeBuilder({ page }).setLegacyMode().analyze()).violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    ),
  ).toEqual([]);
});
