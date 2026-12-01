import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('downloads byte-identical regional CSV including the BOM', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A20-F03/');
  await page.getByLabel('Delimiter').selectOption(';');
  await page.getByLabel('Decimal separator').selectOption(',');
  await page.getByLabel('Include UTF-8 BOM').check();
  const preview = page.getByRole('region', { name: 'CSV preview' });
  await expect(preview).toContainText('Élodie;12,5');
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  const download = await pending;
  const bytes = await readFile(await download.path());
  expect(bytes).toEqual(Buffer.from((await preview.textContent()) ?? ''));
  expect([...bytes.subarray(0, 3)]).toEqual([239, 187, 191]);
});
