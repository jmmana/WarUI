import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('uses prefix protection in CSV and native typed text in XLSX', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A29-F10/');
  const csvPending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  const csv = await csvPending;
  expect(await readFile(await csv.path(), 'utf8')).toContain(
    "'=1+1,-42,'+12025550123",
  );
  await expect(page.getByText('3 cells guarded')).toBeVisible();
  const xlsxPending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export XLSX' }).click();
  const xlsx = await xlsxPending;
  const xml = (await readFile(await xlsx.path())).toString();
  expect(xml).toContain('t="inlineStr"><is><t xml:space="preserve">=1+1');
  expect(xml).toContain('<c r="B2"><v>-42</v></c>');
  await page.getByLabel('Formula protection').selectOption('off');
  await expect(page.getByRole('alert')).toContainText(
    'Formula protection is off',
  );
});
