import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Pinning state for columns and rows', async ({ page }) => {
  await page.goto('/components/grid/GRID-A21-F05/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByRole('button', { name: 'Pin name to both sides' }).click();
  await expect(page.getByRole('status', { name: 'Pinning result' })).toHaveText('PIN_CONFLICT');
  await page.getByRole('button', { name: 'Pin a stale row' }).click();
  await expect(page.getByRole('status', { name: 'Pinning result' })).toHaveText('STALE_ROW_ID');
  await expect(page.getByText('"top"').first()).toBeVisible();
});
