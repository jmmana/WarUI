import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('downloads reordered checklist fields and excludes utility columns', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A20-F04/');
  await page.getByRole('button', { name: 'Move customer up' }).click();
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  const file = await pending;
  const [header] = (await readFile(await file.path(), 'utf8')).split('\r\n');
  expect(header).toBe('customer,id,amount,city,status,date');
});
