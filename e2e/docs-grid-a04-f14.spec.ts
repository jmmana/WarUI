import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('applies rows pushed by the server without a reload', async ({ page }) => {
  await page.goto('/components/grid/GRID-A04-F14/');
  const grid = page.getByRole('grid', { name: 'Orders' });
  const total = grid
    .locator('[aria-rowindex="3"]')
    .getByRole('gridcell')
    .nth(2);
  await expect(total).toBeVisible({ timeout: 10000 });
  const before = await total.innerText();
  await expect(total).not.toHaveText(before, { timeout: 15000 });
});
