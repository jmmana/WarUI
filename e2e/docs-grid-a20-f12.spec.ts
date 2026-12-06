import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('writes formulas with cached values and reports the static fallback', async ({ page }) => {
  await page.goto('/components/grid/GRID-A20-F12/');
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export XLSX with totals' }).click();
  const file = await pending;
  const text = (await readFile(await file.path())).toString();
  expect(text).toContain('<f>SUM(B3:B4)</f><v>2214.5</v>');
  await expect(page.getByRole('log', { name: 'Export log' })).toContainText('fallback=product');
});

test('disables non-XLSX formats with an explanation', async ({ page }) => {
  await page.goto('/components/grid/GRID-A20-F12/');
  await page.getByLabel('Format').selectOption({ index: 1 });
  const button = page.getByRole('button', { name: 'Export XLSX with totals' });
  await expect(button).toHaveAttribute('aria-disabled', 'true');
  await expect(page.locator('#format-note')).toContainText('only for XLSX');
});
