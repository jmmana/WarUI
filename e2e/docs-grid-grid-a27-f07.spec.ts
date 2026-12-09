import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Explicit data boundaries', async ({ page }) => {
  await page.goto('/components/grid/GRID-A27-F07/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await expect(page.getByRole('status', { name: 'Shared columns' })).toHaveText(
    'none',
  );
  await expect(page.getByText('"rows":[]')).toBeVisible();
  await page.getByLabel('Share name column').check();
  await page.getByLabel('Rows shared').selectOption('2');
  await expect(page.getByRole('status', { name: 'Shared columns' })).toHaveText(
    'name,age',
  );
  await expect(page.getByText('"rows":[{"name"').first()).toBeVisible();
  await page.getByLabel('Mask names').check();
  await expect(page.getByText('"name":"***"').first()).toBeVisible();
});
