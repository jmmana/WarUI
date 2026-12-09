import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('scrolls both grids together', async ({ page }) => {
  await page.goto('/components/grid/GRID-A26-F05/');
  const first = page.getByRole('grid', { name: 'This year' });
  const second = page.getByRole('grid', { name: 'Last year' });
  await first.evaluate((grid) => (grid.scrollTop = 400));
  await expect.poll(() => second.evaluate((grid) => grid.scrollTop)).toBe(400);
});
