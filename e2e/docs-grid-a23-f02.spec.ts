import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('names two grids and warns when a grid is unnamed', async ({ page }) => {
  await page.goto('/components/grid/GRID-A23-F02/');
  await expect(page.getByRole('grid', { name: 'Open invoices' })).toBeVisible();
  await expect(page.getByRole('grid', { name: 'Paid invoices' })).toBeVisible();
  await expect(
    page.getByRole('status', { name: 'Computed accessible name' }),
  ).toHaveText('Accessible name: Open invoices');
  await page.getByLabel('Naming strategy').selectOption('ariaLabelledBy');
  await expect(page.getByRole('grid', { name: 'Open invoices' })).toBeVisible();
  await page.getByLabel('Naming strategy').selectOption('none');
  await expect(page.getByText('Warning: no accessible name')).toBeVisible();
  await expect(page.getByRole('grid', { name: 'Paid invoices' })).toBeVisible();
});
