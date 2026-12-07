import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('URL state persistence and deep links', async ({ page }) => {
  await page.goto('/components/grid/GRID-A21-F16/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByRole('columnheader', { name: /Name/ }).first().click();
  await expect(page.getByRole('status', { name: 'Address bar' })).toContainText('tab=open');
  await expect(page.getByRole('status', { name: 'Address bar' })).toContainText('gs=r.');
  await page.getByLabel('Encoding').selectOption('compressed');
  await expect(page.getByRole('status', { name: 'Address bar' })).toContainText('gs=c.');
  await page.getByLabel('Tiny length limit').check();
  await expect(page.getByRole('log', { name: 'URL warnings' })).toContainText('omitted');
  await page.getByLabel('Paste parameter').fill('zz');
  await expect(page.getByRole('log', { name: 'URL warnings' })).toContainText('unknown encoding');
});
