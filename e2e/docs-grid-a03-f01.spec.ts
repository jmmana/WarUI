import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('binds a local array and reflects its row count', async ({ page }) => {
  await page.goto('/components/grid/GRID-A03-F01/');
  const status = page.getByRole('status', { name: 'Displayed row count' });
  const grid = page.getByRole('grid', { name: 'Products' });
  await expect(status).toHaveText('12 rows');
  await expect(grid).toHaveAttribute('aria-rowcount', '13');
  await expect(grid.getByRole('columnheader', { name: 'Stock' })).toBeVisible();
  await page.getByRole('slider', { name: 'Row count' }).fill('30');
  await expect(status).toHaveText('30 rows');
  await expect(grid).toHaveAttribute('aria-rowcount', '31');
  await page.getByRole('checkbox', { name: 'Show stock column' }).uncheck();
  await expect(grid.getByRole('columnheader', { name: 'Stock' })).toHaveCount(
    0,
  );
  await page.getByRole('button', { name: 'Log row count' }).click();
  await expect(page.getByRole('log', { name: 'Demo console' })).toContainText(
    'getDisplayedRowCount() = 30',
  );
  const first = grid.getByRole('columnheader').first();
  await first.focus();
  await first.press('ArrowRight');
  await expect(grid.getByRole('columnheader').nth(1)).toBeFocused();
});
