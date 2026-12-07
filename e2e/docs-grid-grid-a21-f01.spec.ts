import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Get and set grid state round trip', async ({ page }) => {
  await page.goto('/components/grid/GRID-A21-F01/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByRole('columnheader', { name: /Name/ }).first().click();
  await page.getByRole('button', { name: 'Capture state' }).click();
  await expect(page.getByText('"colId": "name"').first()).toBeVisible();
  await page.getByRole('button', { name: 'Remount with defaults' }).click();
  await page.getByRole('button', { name: 'Apply captured state' }).click();
  await expect(page.getByRole('status', { name: 'Restore result' })).toContainText('Restored');
  await expect(page.getByRole('columnheader', { name: /Name/ }).first()).toHaveAttribute('aria-sort', 'ascending');
  await page.getByRole('button', { name: 'Apply to same grid' }).click();
  await expect(page.getByRole('status', { name: 'Restore result' })).toHaveText('No change');
});
