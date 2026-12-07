import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Reference LINQ / IQueryable translator', async ({ page }) => {
  await page.goto('/components/grid/GRID-A05-F19/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByLabel('Name contains').fill('an');
  await expect(page.getByRole('status', { name: 'Constants' })).toContainText('"p0":"an"');
  await expect(page.getByText('x.Name.ToLower().Contains(p0.ToLower())')).toBeVisible();
  await page.getByLabel('Case-insensitive collation strategy').check();
  await expect(page.getByText('x.Name.Contains(p0)')).toBeVisible();
});
