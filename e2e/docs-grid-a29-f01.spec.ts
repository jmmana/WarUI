import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('renders raw and formatted markup as isolated literal cell text', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A29-F01/');
  const table = page.getByRole('table', { name: 'User comments' });
  await expect(
    table.getByRole('cell', { name: '<script>0</script>' }),
  ).toHaveAttribute('dir', 'auto');
  await expect(table.locator('tbody script, tbody img')).toHaveCount(0);
  await expect(
    table.getByRole('cell', { name: '&lt;b&gt;encoded text&lt;/b&gt;' }),
  ).toBeVisible();
  await page
    .getByRole('checkbox', { name: 'Return markup from formatter' })
    .check();
  await expect(
    table.getByRole('cell', { name: '<b>Needs review</b>' }),
  ).toBeVisible();
  await expect(table.locator('tbody b')).toHaveCount(0);
});
