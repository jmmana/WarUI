import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Cross-grid selection synchronization', async ({ page }) => {
  await page.goto('/components/grid/GRID-A26-F06/');
  await expect(page.getByRole('grid', { name: 'First grid' })).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByRole('button', { name: 'Select row 10 in first grid' }).click();
  await expect(page.getByRole('status', { name: 'Second grid selected ids' })).toHaveText('10,11');
  await expect(page.getByRole('log', { name: 'Selection sync log' })).toContainText('second sync 2');
});
