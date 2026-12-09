import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Related-field projection and expansion', async ({ page }) => {
  await page.goto('/components/grid/GRID-A05-F28/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await expect(page.getByRole('status', { name: 'Projection status' })).toHaveText('Ready');
  await page.getByLabel('Select customer name').check();
  await expect(page.getByText('$expand=customer($select=name)')).toBeVisible();
  await page.getByLabel('Request forbidden relation').check();
  await expect(page.getByRole('status', { name: 'Projection status' })).toHaveText('relation not allowed: payroll');
});
