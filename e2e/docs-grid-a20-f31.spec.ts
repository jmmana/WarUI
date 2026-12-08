import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('multi-sheet workbook and multi-grid export', async ({ page, browserName }) => {
  await page.goto('/components/grid/GRID-A20-F31/');
  const result = page.getByRole('status', { name: 'Workbook result' });
  await page.getByRole('button', { name: 'Export workbook' }).click();
  await expect(result).toContainText('3 sheets');
  const sheets = page.locator('pre[aria-label="Sheets"]');
  await expect(sheets).toContainText('Orders_ 2026 (500 rows, renamed');
  await expect(sheets).toContainText('Orders_ 2026 (2) (15 rows');
  await page.getByLabel('Include Stock').uncheck();
  await page.getByRole('button', { name: 'Export workbook' }).click();
  await expect(result).toContainText('2 sheets');
  if (browserName === 'firefox') return;
  expect(
    (await new AxeBuilder({ page }).setLegacyMode().analyze()).violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    ),
  ).toEqual([]);
});
