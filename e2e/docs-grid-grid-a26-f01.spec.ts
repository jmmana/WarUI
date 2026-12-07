import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Multiple independent grids on one page', async ({ page }) => {
  await page.goto('/components/grid/GRID-A26-F01/');
  await expect(page.getByRole('grid', { name: 'First grid' })).toHaveAttribute('aria-rowcount', /\d+/);
  await expect(page.getByRole('status', { name: 'Registered grids' })).toHaveText('grid-1, grid-2');
  await page.getByRole('button', { name: 'Sort first grid by name' }).click();
  await expect(page.getByRole('status', { name: 'Second grid sort' })).toHaveText('unchanged');
  await page.getByRole('button', { name: 'Destroy second grid' }).click();
  await expect(page.getByRole('status', { name: 'Registered grids' })).toHaveText('grid-1');
  await expect(page.getByRole('grid', { name: 'First grid' }).getByRole('columnheader', { name: /Name/ })).toHaveAttribute('aria-sort', 'ascending');
});
