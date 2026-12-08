import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Storage adapter interface and local storage adapter', async ({ page }) => {
  await page.goto('/components/grid/GRID-A21-F15/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByLabel('Simulate blocked storage').check();
  await page.getByRole('button', { name: 'Save state' }).click();
  await expect(page.getByRole('log', { name: 'Adapter warnings' })).toContainText('using memory');
  await page.getByLabel('Simulate blocked storage').uncheck();
  await page.getByRole('columnheader', { name: /Name/ }).first().click();
  await page.getByRole('button', { name: 'Save state' }).click();
  await expect(page.getByRole('status', { name: 'Adapter result' })).toHaveText('Saved');
  await page.getByRole('button', { name: 'Load state' }).click();
  await expect(page.getByRole('status', { name: 'Adapter result' })).toHaveText('Loaded');
});
