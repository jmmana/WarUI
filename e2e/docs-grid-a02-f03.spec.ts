import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('drives <war-grid> attributes, properties, events and reconnect', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A02-F03/');
  const grid = page.getByRole('grid', { name: 'Products' });
  const host = page.locator('war-grid[aria-label="Products"]');
  await expect(grid.getByRole('gridcell', { name: 'Product 1' })).toBeVisible();
  await page.getByRole('button', { name: 'Switch theme' }).click();
  await expect(host).toHaveAttribute('theme', 'dark');
  await page.getByRole('button', { name: 'Edit row-height' }).click();
  await expect(host).toHaveAttribute('row-height', '48');
  await grid.getByRole('gridcell', { name: 'Product 2' }).click();
  const log = page.getByRole('log', { name: 'Event log' });
  await expect(log).toContainText('war-cell-click');
  await expect(log).toContainText('war-selection-change');
  await page.getByRole('button', { name: 'Assign new rowData' }).click();
  await expect(
    grid.getByRole('gridcell', { name: 'Updated 1 1', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Remove element' }).click();
  await expect(grid).toHaveCount(0);
  await page.getByRole('button', { name: 'Re-append element' }).click();
  await expect(
    grid.getByRole('gridcell', { name: 'Updated 1 1', exact: true }),
  ).toBeVisible();
});
