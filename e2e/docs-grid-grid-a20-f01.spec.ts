import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('downloads the current order table and lets users omit the CSV header', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A20-F01/');
  const download = async () => {
    const pending = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export CSV' }).click();
    return pending;
  };
  const initial = await download();
  expect(initial.suggestedFilename()).toBe('orders.csv');
  const lines = (await readFile(await initial.path(), 'utf8')).split('\r\n');
  expect(lines).toHaveLength(51);
  expect(lines[0]).toBe('Order,Customer,Date,Amount,Status,Notes');
  expect(lines[1]).toContain('"東京, delivery"');
  await expect(page.getByText('Downloaded orders.csv')).toHaveAttribute(
    'role',
    'status',
  );

  await page.getByLabel('File name').fill('newest');
  await page.getByLabel('Include header row').uncheck();
  await page.getByLabel('Show Customer first').check();
  await page.getByLabel('Sort newest first').check();
  const updated = await download();
  expect(updated.suggestedFilename()).toBe('newest.csv');
  const reordered = (await readFile(await updated.path(), 'utf8')).split(
    '\r\n',
  );
  expect(reordered).toHaveLength(50);
  expect(reordered[0]).toMatch(/^Customer 50,50,/u);
});
