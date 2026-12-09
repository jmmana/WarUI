import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('keeps the old value when the edit is cancelled', async ({ page }) => {
  await page.goto('/components/grid/GRID-A26-F03/');
  const grid = page.getByRole('grid', { name: 'Orders' });
  await grid.getByRole('gridcell', { name: '120' }).dblclick();
  await grid.locator('input').fill('-5');
  await page.keyboard.press('Enter');
  await expect(
    page.getByRole('status').filter({ hasText: 'cannot be negative' }),
  ).toBeVisible();
  await expect(grid.getByRole('gridcell', { name: '120' })).toBeVisible();
});
