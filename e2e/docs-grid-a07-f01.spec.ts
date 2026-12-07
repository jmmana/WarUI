import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('renders typed columns, a nested path column and switchable source', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A07-F01/');
  const table = page.getByRole('grid', { name: 'Orders' });
  await expect(table.getByRole('columnheader')).toHaveCount(4);
  await expect(
    table.getByRole('columnheader', { name: 'Customer' }),
  ).toBeVisible();
  const ids = page.getByRole('status', { name: 'Column ids' });
  await expect(ids).toHaveText('Column ids: id, customer.name, total, status');
  await page.getByLabel('Extra column').selectOption('city');
  await expect(table.getByRole('columnheader', { name: 'City' })).toBeVisible();
  await expect(
    table.getByRole('gridcell', { name: 'Lisbon', exact: true }).first(),
  ).toBeVisible();
  await page.getByRole('checkbox', { name: 'Use explicit id' }).check();
  await expect(ids).toContainText('order-id, customer-name');
  const source = page.locator('pre[aria-label="Source code"]');
  await expect(source).toContainText('@ts-expect-error');
  await page
    .getByRole('checkbox', { name: 'Show TypeScript source' })
    .uncheck();
  await expect(source).not.toContainText('@ts-expect-error');
  await expect(table.getByRole('columnheader')).toHaveCount(5);
});
