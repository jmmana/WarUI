import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('pivots by region and year, and restores the flat rows', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A18-F01/');
  const table = page.getByRole('grid', { name: 'Orders' });
  await expect(table.getByRole('columnheader', { name: '2025' })).toBeVisible();
  await expect(table.getByText('Grand total')).toBeVisible();
  await table.getByRole('button', { name: 'Expand Africa' }).click();
  await expect(table.getByText('Kenya')).toBeVisible();
  await page
    .getByRole('checkbox', { name: 'Pivot by region and year' })
    .uncheck();
  await expect(
    table.getByRole('columnheader', { name: /Revenue/ }),
  ).toBeVisible();
});
