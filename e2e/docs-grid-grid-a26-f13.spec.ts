import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Plugin registration and lifecycle', async ({ page }) => {
  await page.goto('/components/grid/GRID-A26-F13/');
  await expect(page.getByRole('grid', { name: 'First grid' })).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByRole('button', { name: 'Register plugin', exact: true }).click();
  await expect(page.getByRole('status', { name: 'Plugin status' })).toHaveText('active');
  await page.getByRole('columnheader', { name: /Name/ }).first().click();
  await expect(page.getByRole('log', { name: 'Plugin log' })).toContainText('audit saw a sort');
  await page.getByRole('button', { name: 'Register plugin again' }).click();
  await expect(page.getByRole('log', { name: 'Plugin log' })).toContainText('already registered');
  await page.getByRole('button', { name: 'Unregister plugin' }).click();
  await expect(page.getByRole('status', { name: 'Plugin status' })).toHaveText('disposed');
});
