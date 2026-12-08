import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Group and aggregate nodes', async ({ page }) => {
  await page.goto('/components/grid/GRID-A05-F06/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByLabel('Aggregate field').selectOption('name');
  await page.getByLabel('Aggregate function').selectOption('sum');
  await expect(page.getByRole('status', { name: 'Group result' })).toContainText('Invalid');
  await page.getByLabel('Aggregate function').selectOption('count');
  await expect(page.getByRole('status', { name: 'Group result' })).toContainText('groups');
});
