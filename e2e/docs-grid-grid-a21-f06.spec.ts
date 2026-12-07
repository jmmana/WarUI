import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Selection and expansion state', async ({ page }) => {
  await page.goto('/components/grid/GRID-A21-F06/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByRole('button', { name: 'Select first three' }).click();
  await expect(page.getByText('"mode": "some"')).toBeVisible();
  await page.getByRole('button', { name: 'Select all except one' }).click();
  await expect(page.getByText('"mode": "all"')).toBeVisible();
  await page.getByRole('button', { name: 'Restore with stale id' }).click();
  await expect(page.getByRole('status', { name: 'Selection restore result' })).toHaveText('1 stale');
});
