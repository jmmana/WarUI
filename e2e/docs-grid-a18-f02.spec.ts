import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('expands, collapses and rebuilds the row hierarchy', async ({ page }) => {
  await page.goto('/components/grid/GRID-A18-F02/');
  const grid = page.getByRole('treegrid', { name: 'Revenue pivot' });
  await expect(grid.getByRole('row')).toHaveCount(7);
  await page.getByRole('button', { name: 'Collapse all' }).click();
  await expect(grid.getByRole('row')).toHaveCount(3);
  await page.getByRole('button', { name: 'Expand all' }).click();
  await expect(grid.getByRole('row')).toHaveCount(7);
  await page.getByLabel('Row fields').selectOption('region');
  await expect(grid.getByRole('row')).toHaveCount(3);
  await page.getByLabel('Group display').selectOption('multipleColumns');
  await expect(grid.getByRole('columnheader')).toHaveCount(2);
});
