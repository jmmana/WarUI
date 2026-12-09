import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Schema migrations between state versions', async ({ page }) => {
  await page.goto('/components/grid/GRID-A21-F20/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await expect(
    page.getByRole('status', { name: 'Migration result' }),
  ).toHaveText('Migrated (dry run)');
  await expect(
    page
      .getByRole('tabpanel', { name: 'Demo' })
      .getByText('columnRename')
      .first(),
  ).toBeVisible();
  await page.getByLabel('Remove the v2 to v3 step').check();
  await expect(
    page.getByRole('status', { name: 'Migration result' }),
  ).toHaveText('missing migration from v2 to v3');
});
