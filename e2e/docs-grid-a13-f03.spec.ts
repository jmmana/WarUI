import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('highlights the cells a reference resolves to', async ({ page }) => {
  await page.goto('/components/grid/GRID-A13-F03/');
  const status = page.getByRole('status', { name: 'Reference result' });
  const table = page.getByRole('table', { name: 'Reference grid' });
  await expect(status).toContainText('Resolves to 9 cells (B2:D4)');
  await expect(table.locator('td[data-referenced="true"]')).toHaveCount(9);
  await page.getByLabel('Reference', { exact: true }).fill('A:A');
  await expect(table.locator('td[data-referenced="true"]')).toHaveCount(10);
  await page.getByLabel('Reference', { exact: true }).fill('C5:A1');
  await expect(status).toContainText('(A1:C5)');
  await page.getByLabel('Reference', { exact: true }).fill('Z99');
  await expect(status).toHaveText('#REF!');
});

test('shifts letters in visual mode but not in columnId mode', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A13-F03/');
  const table = page.getByRole('table', { name: 'Reference grid' });
  await expect(
    table.getByRole('columnheader', { name: 'Column C' }),
  ).toBeVisible();
  await page.getByLabel('Hide column B').check();
  await expect(
    table.getByRole('columnheader', { name: 'Column F' }),
  ).toHaveCount(0);
  await expect(
    table.getByRole('columnheader', { name: 'Column B' }),
  ).toBeVisible();
  await page.getByLabel('Reference mode').selectOption('columnId');
  await expect(
    table.getByRole('columnheader', { name: 'Column B' }),
  ).toHaveCount(0);
  await expect(
    table.getByRole('columnheader', { name: 'Column F' }),
  ).toBeVisible();
});
