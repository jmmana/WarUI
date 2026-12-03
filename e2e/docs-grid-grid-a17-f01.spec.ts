import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('expands a nested tree and falls back to a flat list', async ({ page }) => {
  await page.goto('/components/grid/GRID-A17-F01/');
  const tree = page.getByRole('treegrid', { name: 'Chart of accounts' });
  await expect(tree.getByRole('row')).toHaveCount(5);
  await page
    .getByRole('button', { name: 'Expand Account 1', exact: true })
    .click();
  await expect(tree.getByRole('row')).toHaveCount(8);
  await expect(
    page.getByRole('button', { name: 'Collapse Account 1', exact: true }),
  ).toBeVisible();
  await page.getByLabel('Children field').selectOption('items');
  await expect(tree.getByRole('row')).toHaveCount(5);
  await expect(
    page.getByRole('button', { name: 'Expand Account 1', exact: true }),
  ).toBeVisible();
  await page.getByLabel('Tree data').uncheck();
  const flat = page.getByRole('grid', { name: 'Chart of accounts' });
  await expect(flat.getByRole('row')).toHaveCount(5);
  await expect(flat.getByRole('button')).toHaveCount(0);
});
