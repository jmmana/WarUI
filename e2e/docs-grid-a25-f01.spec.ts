import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('renders the default themed grid and inspects its tokens', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A25-F01/');
  const grid = page.getByRole('grid', { name: 'Orders' });
  await expect(grid).toHaveAttribute('aria-rowcount', '51');
  await expect(
    page.getByRole('button', { name: 'Save changes' }),
  ).toBeVisible();
  await expect(page.getByLabel('Search orders')).toBeVisible();
  await expect(
    page.getByRole('region', { name: 'Token inspector' }),
  ).toHaveCount(0);
  await page.getByLabel('Toggle token inspector overlay').check();
  const panel = page.getByRole('region', { name: 'Token inspector' });
  await expect(panel).toContainText('--war-grid-focus-ring');
  await grid.getByRole('columnheader', { name: 'Name' }).hover();
  await expect(
    page.getByRole('status', { name: 'Hovered tokens' }),
  ).toContainText('--war-grid-header-bg');
  await grid.getByRole('gridcell', { name: 'Order 3', exact: true }).hover();
  await expect(
    page.getByRole('status', { name: 'Hovered tokens' }),
  ).toContainText('Cell: --war-grid-bg');
  await page.getByLabel('Show WarUI sibling components').uncheck();
  await expect(page.getByRole('button', { name: 'Save changes' })).toHaveCount(
    0,
  );
});
