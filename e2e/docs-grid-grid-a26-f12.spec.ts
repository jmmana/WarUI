import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Calculated columns', async ({ page }) => {
  await page.goto('/components/grid/GRID-A26-F12/');
  await expect(page.getByRole('grid', { name: 'First grid' })).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByRole('button', { name: 'Evaluate all rows' }).click();
  await page.getByRole('button', { name: 'Evaluate all rows' }).click();
  await expect(page.getByRole('status', { name: 'Recompute count' })).toHaveText('500');
  await page.getByRole('button', { name: 'Change one row age' }).click();
  await expect(page.getByRole('status', { name: 'Recompute count' })).toHaveText('501');
  await page.getByRole('button', { name: 'Try unsafe expression' }).click();
  await expect(page.getByRole('status', { name: 'Sandbox result' })).toHaveText('Blocked');
});
