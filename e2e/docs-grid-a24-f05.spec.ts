import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('reformats cells with the locale and mirrors for Arabic', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A24-F05/');
  const grid = page.getByRole('grid', { name: 'Sales' });
  await expect(
    grid.getByRole('gridcell', { name: '1,234,567.5', exact: true }),
  ).toBeVisible();
  await page.getByLabel('Language').selectOption('de-DE');
  await expect(
    grid.getByRole('gridcell', { name: '1.234.567,5', exact: true }),
  ).toBeVisible();
  await page.getByLabel('Language').selectOption('ar-EG');
  await expect(grid).toHaveCSS('direction', 'rtl');
  const day = await grid.getByRole('columnheader').first().boundingBox();
  const units = await grid.getByRole('columnheader').nth(1).boundingBox();
  expect(day!.x).toBeGreaterThan(units!.x);
});
