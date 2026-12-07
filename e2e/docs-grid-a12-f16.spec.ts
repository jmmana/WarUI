import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('continues number, date and text patterns when filling down', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A12-F16/');
  await page.getByRole('button', { name: 'Fill down to row 6' }).click();
  const table = page.getByRole('grid', { name: 'Series samples' });
  await expect(
    table.getByRole('gridcell', { name: '15', exact: true }),
  ).toBeVisible();
  await expect(
    table.getByRole('gridcell', { name: '25', exact: true }),
  ).toBeVisible();
  await expect(
    table.getByRole('gridcell', { name: 'Item 3', exact: true }),
  ).toBeVisible();
  await expect(
    table.getByRole('gridcell', { name: '2024-03-31', exact: true }),
  ).toBeVisible();
  await expect(page.getByRole('status', { name: 'Fill result' })).toContainText(
    'Filled',
  );
});

test('copies the source cells when series detection is off', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A12-F16/');
  await page.getByLabel('Series detection').uncheck();
  await page.getByRole('button', { name: 'Fill down to row 6' }).click();
  const table = page.getByRole('grid', { name: 'Series samples' });
  await expect(
    table.getByRole('gridcell', { name: '15', exact: true }),
  ).toHaveCount(0);
  await expect(
    table.getByRole('gridcell', { name: 'Item 3', exact: true }),
  ).toHaveCount(0);
});
