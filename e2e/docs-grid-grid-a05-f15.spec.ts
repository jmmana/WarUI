import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('AST version migrations', async ({ page }) => {
  await page.goto('/components/grid/GRID-A05-F15/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByRole('button', { name: 'Migrate v1 sample' }).click();
  await expect(page.getByRole('status', { name: 'Migration result' })).toHaveText('v1 to v3');
  await page.getByLabel('Remove the v2 to v3 step').check();
  await page.getByRole('button', { name: 'Migrate v1 sample' }).click();
  await expect(page.getByRole('status', { name: 'Migration result' })).toHaveText('MIGRATION_MISSING');
});
