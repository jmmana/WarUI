import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Column state: order, width, visibility and flex', async ({ page }) => {
  await page.goto('/components/grid/GRID-A21-F02/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByRole('button', { name: 'Apply width 9999 to Name' }).click();
  await expect(page.getByRole('status', { name: 'Column restore result' })).toHaveText('WIDTH_CLAMPED');
  await expect(page.getByText('"width": 300')).toBeVisible();
  await page.getByRole('button', { name: 'Apply unknown column' }).click();
  await expect(page.getByRole('status', { name: 'Column restore result' })).toHaveText('UNKNOWN_COLUMN');
});
