import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('shows computed totals, sorts them and recomputes on context change', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A03-F12/');
  const grid = page.getByRole('grid', { name: 'Orders' });
  const rows = grid.getByRole('row');
  await expect(rows.nth(1)).toContainText('19');
  await page.getByRole('button', { name: 'Sort by Total' }).click();
  await expect(rows.nth(1)).toContainText('B');
  await expect(rows.nth(3)).toContainText('A');
  await page.getByRole('button', { name: 'Edit qty of row 1' }).click();
  await expect(grid).toContainText('29');
  await page.getByLabel('Tax rate (%)').fill('10');
  await page.getByLabel('Tax rate (%)').press('Tab');
  await expect(grid).toContainText('31.9');
  await page.getByRole('checkbox', { name: 'Include discount' }).uncheck();
  await expect(grid).toContainText('33');
});
