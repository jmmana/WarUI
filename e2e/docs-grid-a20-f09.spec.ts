import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('writes the chosen number format, frozen pane and header style', async ({ page }) => {
  await page.goto('/components/grid/GRID-A20-F09/');
  await page.getByLabel('Currency format').fill('0.0 "kg"');
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export formatted XLSX' }).click();
  const file = await pending;
  expect(file.suggestedFilename()).toBe('sales.xlsx');
  const text = (await readFile(await file.path())).toString();
  expect(text).toContain('formatCode="0.0 &quot;kg&quot;"');
  expect(text).toContain('state="frozen"');
  expect(text).toContain('FF1F4E79');
  expect(text).toContain('FFC00000');
  await expect(page.getByRole('log', { name: 'Export log' })).toHaveText('Downloaded sales.xlsx');
});
