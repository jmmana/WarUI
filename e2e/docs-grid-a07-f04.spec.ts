import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('formats numbers by locale, applies negative style and sorts numerically', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A07-F04/');
  const table = page.getByRole('grid', { name: 'Metrics' });
  await expect(
    table.getByRole('gridcell', { name: '1,234,567.50', exact: true }),
  ).toBeVisible();
  await page.getByLabel('Locale').selectOption('de-DE');
  await expect(
    table.getByRole('gridcell', { name: '1.234.567,50', exact: true }),
  ).toBeVisible();
  await expect(
    table.getByRole('gridcell', { name: '-2.500,00', exact: true }),
  ).toBeVisible();
  await page.getByLabel('Negative style').selectOption('parentheses');
  await expect(
    table.getByRole('gridcell', { name: '(2.500,00)', exact: true }),
  ).toBeVisible();
  await page.getByLabel('Notation').selectOption('compact');
  await expect(
    table.getByRole('gridcell', { name: '1.234.567,50', exact: true }),
  ).toHaveCount(0);
  await page.getByRole('button', { name: 'Sort by revenue' }).click();
  await expect(page.getByRole('status', { name: 'Revenue order' })).toHaveText(
    '-2500, 980, 1234567.5, empty',
  );
});
