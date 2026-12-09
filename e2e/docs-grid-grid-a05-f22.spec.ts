import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Server-side authorization and policy injection', async ({ page }) => {
  await page.goto('/components/grid/GRID-A05-F22/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await expect(page.getByRole('status', { name: 'Authorization result' })).toHaveText('Authorized');
  await expect(page.getByText('"value": "Tenant A"')).toBeVisible();
  await page.getByLabel('Filter on a forbidden field').check();
  await expect(page.getByRole('status', { name: 'Authorization result' })).toHaveText('FORBIDDEN_FIELD');
  await page.getByLabel('Principal').selectOption('admin');
  await expect(page.getByRole('status', { name: 'Authorization result' })).toHaveText('Authorized');
});
