import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('renders raw and formatted markup as isolated literal cell text', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A29-F01/');
  const grid = page.getByRole('grid', { name: 'User comments' });
  await expect(
    grid.locator('[data-custom="1"]', { hasText: '<script>0</script>' }),
  ).toHaveAttribute('dir', 'auto');
  await expect(grid.locator('script, img')).toHaveCount(0);
  await expect(
    grid.getByRole('gridcell', { name: '&lt;b&gt;encoded text&lt;/b&gt;' }),
  ).toBeVisible();
  await page
    .getByRole('checkbox', { name: 'Return markup from formatter' })
    .check();
  await expect(
    grid.getByRole('gridcell', { name: '<b>Needs review</b>' }),
  ).toBeVisible();
  await expect(grid.locator('b')).toHaveCount(0);
  await expect(
    page.getByRole('status', { name: 'Cell inspection' }),
  ).toHaveText('0 elements · 1 text nodes');
});
