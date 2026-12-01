import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('mounts, updates and destroys a vanilla grid', async ({ page }) => {
  await page.goto('/components/grid/GRID-A02-F02/');
  const counter = page.getByRole('status', { name: 'Instance counter' });
  const grid = page.getByRole('grid', { name: 'Mounted grid' });
  await expect(counter).toHaveText('Active grids: 1');
  await expect(grid).toHaveAttribute('aria-rowcount', '101');
  await expect(grid.getByRole('columnheader')).toHaveCount(4);
  await page
    .getByRole('button', { name: 'Update config (toggle a column)' })
    .click();
  await expect(grid.getByRole('columnheader')).toHaveCount(3);
  await page.getByRole('button', { name: 'Mount', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('GRID_CONTAINER_IN_USE');
  await page.getByRole('button', { name: 'Remount 10x' }).click();
  await expect(counter).toHaveText('Active grids: 1');
  const destroy = page.getByRole('button', { name: 'Destroy', exact: true });
  await destroy.click();
  await expect(destroy).toBeFocused();
  await expect(counter).toHaveText('Active grids: 0');
  await expect(grid).toHaveCount(0);
  await destroy.click();
  await expect(counter).toHaveText('Active grids: 0');
  await page
    .getByRole('button', { name: 'Update config (toggle a column)' })
    .click();
  await expect(page.getByRole('alert')).toContainText('GRID_DESTROYED');
  await page.getByRole('button', { name: 'Mount', exact: true }).click();
  await expect(counter).toHaveText('Active grids: 1');
});
