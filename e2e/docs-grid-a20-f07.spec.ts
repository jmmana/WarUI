import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('previews and downloads typed JSON rows with a schema', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A20-F07/');
  await page.getByLabel('Row shape').selectOption('arrays');
  await page.getByLabel('Include schema').check();
  await page.getByLabel('Date format').selectOption('epoch');
  const preview = page.getByRole('region', { name: 'JSON preview' });
  await expect(preview).toContainText('"schema"');
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export JSON' }).click();
  const file = await pending;
  const text = await readFile(await file.path(), 'utf8');
  expect(text).toBe(await preview.textContent());
  expect(JSON.parse(text).rows).toEqual([[10, 'Ada', true, 0, null]]);
});
