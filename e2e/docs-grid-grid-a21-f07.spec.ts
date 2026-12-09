import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Pagination and scroll position anchoring', async ({ page }) => {
  await page.goto('/components/grid/GRID-A21-F07/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByLabel('Page size').selectOption('100');
  await page.getByRole('button', { name: 'Go to page 99' }).click();
  await expect(page.getByRole('status', { name: 'Pagination result' })).toHaveText('PAGE_CLAMPED');
  await expect(page.getByText('"pageIndex": 4')).toBeVisible();
});
