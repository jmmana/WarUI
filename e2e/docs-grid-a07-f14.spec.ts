import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('formats the margin, keeps the sort and follows the export mode', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A07-F14/');
  const table = page.getByRole('grid', { name: 'Sales' });
  await expect(table.getByRole('row').nth(1)).toContainText('Gamma');
  await expect(table.getByRole('gridcell', { name: '25.0%' })).toBeVisible();
  await page.getByLabel('Use formatter').uncheck();
  await expect(
    table.getByRole('gridcell', { name: '0.25', exact: true }),
  ).toBeVisible();
  await expect(table.getByRole('row').nth(1)).toContainText('Gamma');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  await expect(page.locator('pre[aria-label="Export output"]')).toContainText(
    'Alpha,0.25',
  );
  await page.getByLabel('Use formatter').check();
  await page.getByLabel('Export mode').selectOption('formatted');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  await expect(page.locator('pre[aria-label="Export output"]')).toContainText(
    'Alpha,25.0%',
  );
});
