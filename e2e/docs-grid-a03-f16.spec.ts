import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('adds rows without resetting scroll or selection and rejects duplicates', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A03-F16/');
  const total = page.getByRole('status', { name: 'Row count' });
  const selection = page.getByRole('status', { name: 'Selection' });
  const viewport = page.getByRole('region', { name: 'Orders' });
  await expect(total).toHaveText('Rows: 10000');
  await expect(selection).toHaveText('Selected: order-5000');
  const before = await viewport.evaluate((el) => el.scrollTop);
  await page.getByRole('button', { name: 'Apply add' }).click();
  await expect(total).toHaveText('Rows: 10003');
  await expect(
    page.getByRole('list', { name: 'Added nodes' }).getByRole('listitem'),
  ).toHaveCount(3);
  await expect(selection).toHaveText('Selected: order-5000');
  expect(await viewport.evaluate((el) => el.scrollTop)).toBe(before);
  await page.getByRole('button', { name: 'Add duplicate id' }).click();
  await expect(
    page.getByRole('status', { name: 'Transaction result' }),
  ).toHaveText('Rejected: order-1');
  await expect(total).toHaveText('Rows: 10003');
});
