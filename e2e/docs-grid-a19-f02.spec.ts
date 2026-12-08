import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('keeps the first visible row in view when the page size changes', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A19-F02/');
  const table = page.getByRole('grid', { name: 'Records' });
  await expect(
    table.getByRole('gridcell', { name: 'Row 51', exact: true }),
  ).toBeVisible();
  await page.getByLabel('Rows per page').selectOption('10');
  await expect(
    table.getByRole('gridcell', { name: 'Row 51', exact: true }),
  ).toBeVisible();
  await expect(page.getByRole('log', { name: 'Page size events' })).toContainText(
    'Page size 25 → 10',
  );
});

test('returns to page 1 without anchor preservation', async ({ page }) => {
  await page.goto('/components/grid/GRID-A19-F02/');
  await page.getByLabel('Preserve anchor row').uncheck();
  await page.getByLabel('Rows per page').selectOption('10');
  await expect(
    page
      .getByRole('grid', { name: 'Records' })
      .getByRole('gridcell', { name: 'Row 1', exact: true }),
  ).toBeVisible();
});
