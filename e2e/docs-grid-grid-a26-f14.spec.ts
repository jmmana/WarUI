import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Plugin error isolation', async ({ page }) => {
  await page.goto('/components/grid/GRID-A26-F14/');
  await expect(page.getByRole('grid', { name: 'First grid' })).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByRole('button', { name: 'Register flaky plugin' }).click();
  await expect(page.getByRole('status', { name: 'Flaky status' })).toHaveText('failed');
  await expect(page.getByRole('log', { name: 'Plugin errors' })).toContainText('flaky failed');
  await page.getByRole('columnheader', { name: /Name/ }).first().click();
  await expect(page.getByRole('columnheader', { name: /Name/ }).first()).toHaveAttribute('aria-sort', 'ascending');
  await page.getByRole('button', { name: 'Fix the plugin' }).click();
  await page.getByRole('button', { name: 'Retry flaky plugin' }).click();
  await expect(page.getByRole('status', { name: 'Flaky status' })).toHaveText('active');
});
