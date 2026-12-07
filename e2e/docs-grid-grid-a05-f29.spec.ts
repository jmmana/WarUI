import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Spring Data JPA query adapter', async ({ page }) => {
  await page.goto('/components/grid/GRID-A05-F29/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await expect(page.getByRole('status', { name: 'Adapter result' })).toHaveText('OK');
  await expect(page.getByText('"property": "Id"').first()).toBeVisible();
  await page.getByLabel('Submit unsupported operator').check();
  await expect(page.getByRole('status', { name: 'Adapter result' })).toHaveText('UNSUPPORTED_NODE');
});
