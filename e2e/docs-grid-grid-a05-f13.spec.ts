import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('URL serialization of query state', async ({ page }) => {
  await page.goto('/components/grid/GRID-A05-F13/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await expect(page.getByRole('status', { name: 'Address bar' })).toContainText('?q=j.');
  await page.getByLabel('Encoding').selectOption('base64url');
  await expect(page.getByRole('status', { name: 'Address bar' })).toContainText('?q=b.');
  await page.getByLabel('Paste parameter').fill('garbage');
  await expect(page.getByRole('alert')).toContainText('Invalid');
});
