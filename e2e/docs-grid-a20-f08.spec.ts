import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('downloads a typed XLSX and announces its completion', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A20-F08/');
  await page.getByLabel('Sheet name').fill('Warehouse');
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export XLSX' }).click();
  const file = await pending;
  expect(file.suggestedFilename()).toBe('shipments.xlsx');
  const bytes = await readFile(await file.path());
  expect(bytes.readUInt32LE(0)).toBe(0x04034b50);
  expect(bytes.toString()).toContain('name="Warehouse"');
  // The first and the last of the 10,000 generated rows.
  expect(bytes.toString()).toContain('<c r="B2"><v>0.25</v></c>');
  expect(bytes.toString()).toContain('<c r="B10001"><v>100</v></c>');
  await expect(page.getByRole('status', { name: 'Export status' })).toHaveText(
    'Downloaded shipments.xlsx',
  );
});
