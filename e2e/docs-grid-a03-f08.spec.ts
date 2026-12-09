import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('keeps selection by row id across a refetch and reports duplicates', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A03-F08/');
  const selection = page.getByRole('status', { name: 'Selection' });
  const result = page.getByRole('status', { name: 'Identity result' });
  await expect(selection).toHaveText('Selected: SKU-2, SKU-4');
  await page.getByRole('button', { name: 'Refetch' }).click();
  await expect(selection).toHaveText('Selected: SKU-2, SKU-4');
  await expect(
    page.getByRole('grid', { name: 'Products' }).getByRole('row', { name: /SKU-2 / }),
  ).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('button', { name: 'Inject duplicate id' }).click();
  await expect(result).toHaveText('onDuplicateRowId: SKU-1');
  await page.getByLabel('Use getRowId').uncheck();
  await page.getByRole('button', { name: 'Refetch' }).click();
  await expect(selection).toHaveText('Selected: none');
});
