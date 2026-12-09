import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('downloads formatted values while honoring the status override', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A20-F05/');
  await page.getByLabel('Value mode').selectOption('formatted');
  await page.getByRole('checkbox', { name: 'Export status code' }).check();
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  const file = await pending;
  expect(await readFile(await file.path(), 'utf8')).toContain(
    '"$1,234.50",15%,1/1/2026,P',
  );
});
