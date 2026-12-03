import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('previews and downloads selected tickets including filtered-out rows', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A20-F02/');
  const count = page.getByText(/rows to export/u);
  await expect(count).toHaveText('25 rows to export');
  await page.getByRole('radio', { name: 'visible' }).focus();
  await page.getByRole('radio', { name: 'visible' }).press('ArrowRight');
  await expect(count).toHaveText('5 rows to export');
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  const download = await pending;
  const csv = await readFile(await download.path(), 'utf8');
  expect(csv.split('\r\n')).toHaveLength(6);
  expect(csv).toContain('2,Open');
});
