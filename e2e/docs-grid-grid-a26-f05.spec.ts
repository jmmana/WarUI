import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Cross-grid scroll synchronization', async ({ page }) => {
  await page.goto('/components/grid/GRID-A26-F05/');
  await expect(page.getByRole('grid', { name: 'First grid' })).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByRole('button', { name: 'Scroll first grid to row 120' }).click();
  await expect(page.getByRole('status', { name: 'Peer anchor row' })).not.toHaveText('none');
  await expect(page.getByRole('log', { name: 'Scroll sync log' })).toContainText('second aligned to');
});
