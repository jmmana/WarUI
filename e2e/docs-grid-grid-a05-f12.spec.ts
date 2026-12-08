import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Canonical form and stable query hash', async ({ page }) => {
  await page.goto('/components/grid/GRID-A05-F12/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await expect(page.getByRole('status', { name: 'Equivalence' })).toHaveText('Equivalent');
  await expect(page.getByRole('status', { name: 'Hash A' })).toHaveText(/^[0-9a-f]{64}$/);
});
