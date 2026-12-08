import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Visibility-driven field projection', async ({ page }) => {
  await page.goto('/components/grid/GRID-A05-F27/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await expect(page.getByRole('status', { name: 'Projected fields' })).toContainText('age');
  await page.getByLabel('Show Age').uncheck();
  await expect(page.getByRole('status', { name: 'Projected fields' })).not.toContainText('age');
  await expect(page.getByRole('log', { name: 'Projection changes' })).toContainText('removed: age');
  await page.getByLabel('Show Age').check();
  await expect(page.getByRole('log', { name: 'Projection changes' })).toContainText('added: age');
});
