import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Sort and filter state', async ({ page }) => {
  await page.goto('/components/grid/GRID-A21-F03/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByRole('button', { name: 'Add age filter' }).click();
  await expect(page.getByText('"op": "gt"')).toBeVisible();
  await page.getByRole('button', { name: 'Restore filter on unknown column' }).click();
  await expect(page.getByRole('status', { name: 'Filter restore result' })).toHaveText('UNKNOWN_FILTER_COLUMN');
});
