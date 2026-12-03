import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('protects CSV strings by default and exposes the unsafe-mode warning', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A20-F06/');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  const file = await download;
  const lines = (await readFile(await file.path(), 'utf8')).split('\r\n');
  expect(lines).toContain("'=1+1");
  expect(lines).toContain('-5');
  expect(lines).toContain("'-5");
  await page
    .getByRole('checkbox', { name: 'Protect formula-like text' })
    .uncheck();
  await expect(page.getByRole('alert')).toContainText(
    'Formula protection is off',
  );
});
