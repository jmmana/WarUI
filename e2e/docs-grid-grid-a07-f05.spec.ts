import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('shows ISO minor-unit digits per row and switches to minor-unit storage', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A07-F05/');
  const grid = page.getByRole('grid', { name: 'Invoices' });
  await expect(grid).toContainText('¥125,000');
  await expect(grid).toContainText('€1,234.50');
  await expect(grid).toContainText('12.345');
  await expect(grid).toContainText('⚠');
  await page.getByLabel('Amounts in minor units').check();
  await expect(grid).toContainText('123450');
  await expect(grid).toContainText('€1,234.50');
  await page.getByLabel('Currency display').selectOption('code');
  await expect(grid).toContainText('USD');
});
