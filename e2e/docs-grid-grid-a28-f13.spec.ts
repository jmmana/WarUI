import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('selects features, falls back to the nearest recipe and compares releases', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A28-F13/');
  const total = page.getByRole('status', { name: 'Bundle total' });
  const match = page.getByRole('status', { name: 'Recipe match' });
  await expect(total).toContainText('Recipe: core only');
  await page.getByRole('checkbox', { name: 'Sorting', exact: true }).check();
  await page.getByRole('checkbox', { name: 'Filtering', exact: true }).check();
  await expect(total).toContainText('Recipe: sorting + filtering');
  await expect(match).toContainText('Exact build');
  await expect(
    page.getByRole('list', { name: 'Tree-shake verification' }),
  ).toContainText('Export: absent from the output');
  await page.getByRole('checkbox', { name: 'Selection', exact: true }).check();
  await expect(match).toContainText('No exact build');
  await page.getByLabel('Compare with previous release').check();
  await expect(total).toContainText('Change vs 1.0.0');
  await expect(
    page
      .getByRole('grid', { name: 'Module sizes' })
      .getByRole('gridcell')
      .filter({ hasText: '%)' })
      .first(),
  ).toBeVisible();
  await page.getByLabel('Compression').selectOption('brotli');
  await expect(total).toContainText('Recipe:');
});
