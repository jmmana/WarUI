import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('reformats number cells live when the locale changes', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A24-F05/');
  const table = page.getByRole('grid', { name: 'Numbers' });
  await expect(
    table.getByRole('gridcell', { name: '1,234,567.89', exact: true }),
  ).toBeVisible();
  await page.getByLabel('Locale').selectOption('hi-IN');
  await expect(
    table.getByRole('gridcell', { name: '12,34,567.89', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Sort by quantity' }).click();
  await expect(table.getByRole('row')).toHaveCount(4);
});
