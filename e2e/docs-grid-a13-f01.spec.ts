import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('calculates formulas and recalculates after an edit', async ({ page }) => {
  await page.goto('/components/grid/GRID-A13-F01/');
  const table = page.getByRole('grid', { name: 'Budget' });
  const cell = (name: string) =>
    table.getByRole('gridcell', { name, exact: true });
  await expect(cell('28')).toBeVisible();
  await expect(cell('63')).toBeVisible();
  await cell('28').dblclick();
  await expect(table.locator('input')).toHaveValue('=B3*C3');
  await table.locator('input').fill('=B3*C3+1');
  await table.locator('input').press('Enter');
  await expect(cell('29')).toBeVisible();
  await expect(cell('64')).toBeVisible();
  await page.getByRole('checkbox', { name: 'Calculate formulas' }).uncheck();
  await expect(cell('=B1*C1')).toBeVisible();
});
