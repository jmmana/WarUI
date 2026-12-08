import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('lists every issue or only the first and selects an issue range', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A05-F10/');
  const table = page.getByRole('grid', { name: 'Issues' });
  await expect(table.getByRole('row')).toHaveCount(5);
  await expect(table.getByRole('columnheader', { name: 'Code' })).toBeVisible();
  await page.getByLabel('Validation mode').selectOption('fail-fast');
  await expect(table.getByRole('row')).toHaveCount(2);
  await page.getByLabel('Validation mode').selectOption('collect-all');
  await expect(table.getByRole('row')).toHaveCount(5);
  await table.getByRole('row', { name: /\/page\/offset/ }).click();
  await expect(
    page.getByRole('status', { name: 'Validation status' }),
  ).toContainText('multiple of limit');
  await expect(page.getByLabel('AST (JSON)')).toBeFocused();
});
