import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('reads nested paths, tolerates missing objects and literal-dot keys', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A03-F02/');
  const table = page.getByRole('grid', { name: 'Customers' });
  await expect(
    table.getByRole('columnheader', { name: 'Credit limit' }),
  ).toBeVisible();
  await expect(
    table.getByRole('gridcell', { name: 'Madrid' }).first(),
  ).toBeVisible();
  await expect(table.getByRole('gridcell', { name: 'Gold' }).first()).toBeVisible();
  await page
    .getByRole('button', { name: 'Remove address from a random row' })
    .click();
  await expect(page.getByRole('status', { name: 'Path status' })).toContainText(
    'Removed address from',
  );
  await expect(table.getByRole('columnheader', { name: 'City' })).toBeVisible();
  await page.getByLabel('Suppress dot notation').check();
  await expect(
    table.getByRole('gridcell', { name: 'Literal 1', exact: true }),
  ).toBeVisible();
  await expect(table.getByRole('gridcell', { name: 'Madrid' })).toHaveCount(0);
  await page.getByLabel('Suppress dot notation').uncheck();
  await page.getByLabel('Path depth').selectOption('1');
  await expect(
    table.getByRole('columnheader', { name: 'Address' }),
  ).toBeVisible();
});
