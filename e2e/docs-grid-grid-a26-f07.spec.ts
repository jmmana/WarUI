import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Cross-grid filter synchronization', async ({ page }) => {
  await page.goto('/components/grid/GRID-A26-F07/');
  await expect(page.getByRole('grid', { name: 'First grid' })).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByLabel('Name contains').fill('an');
  await expect(page.getByRole('status', { name: 'Peer filter model' })).toContainText('"title"');
  await page.getByRole('button', { name: 'Add age filter' }).click();
  await expect(page.getByRole('log', { name: 'Sync warnings' })).toContainText('"age" has no mapping');
  await page.getByLabel('Name contains').fill('');
  await expect(page.getByRole('status', { name: 'Peer filter model' })).toHaveText('{}');
});
