import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('State validation and stale reference reconciliation', async ({ page }) => {
  await page.goto('/components/grid/GRID-A21-F11/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByRole('button', { name: 'Validate only' }).click();
  await expect(page.getByRole('status', { name: 'Validation result' })).toContainText('UNKNOWN_COLUMN');
  await page.getByRole('button', { name: 'Apply state with issues' }).click();
  await expect(page.getByRole('status', { name: 'Validation result' })).toContainText('not applied');
  await page.getByLabel('Strict mode').uncheck();
  await page.getByRole('button', { name: 'Apply state with issues' }).click();
  await expect(page.getByRole('status', { name: 'Validation result' })).toContainText('applied:');
});
