import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('shows leaf-weighted parent averages and switches aggregators', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A16-F08/');
  const aggregates = page.getByRole('grid', { name: 'Order aggregates' });
  const north = aggregates
    .getByRole('row')
    .filter({
      has: page.getByRole('rowheader', { name: 'North', exact: true }),
    });
  await expect(
    north.getByRole('gridcell', { name: 'Revenue, sum, 460' }),
  ).toBeVisible();
  await expect(
    north.getByRole('gridcell', { name: 'Discount, avg, 8' }),
  ).toBeVisible();
  await expect(
    north.getByRole('gridcell', { name: 'Quantity, max, 6' }),
  ).toBeVisible();
  await expect(
    aggregates.getByRole('gridcell', { name: 'Discount, avg, empty' }).first(),
  ).toBeVisible();
  await page.getByLabel('Discount aggregator').selectOption('count');
  await expect(
    north.getByRole('gridcell', { name: 'Discount, count, 3' }),
  ).toBeVisible();
  await expect(
    aggregates.getByRole('columnheader', { name: 'Discount' }),
  ).toHaveAccessibleDescription('Aggregate: count');
  await page.getByLabel('Group by').selectOption('country');
  await expect(north).toHaveCount(0);
  await expect(
    aggregates.getByRole('rowheader', { name: 'USA' }),
  ).toBeVisible();
});
