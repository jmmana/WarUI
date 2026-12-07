import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('tampered request is rejected with a 403 alert', async ({ page }) => {
  await page.goto('/components/grid/GRID-A29-F14/');
  await expect(page.getByRole('alert').filter({ hasText: /\S/ })).toHaveCount(
    0,
  );
  await page.getByLabel('Tamper request').check();
  await expect(page.getByRole('alert').filter({ hasText: /\S/ })).toContainText(
    '403',
  );
  await page.getByText('Request inspector').click();
  await expect(page.getByText('"schemaVersion": 1')).toBeVisible();
});

test('manager role may filter on salary', async ({ page }) => {
  await page.goto('/components/grid/GRID-A29-F14/');
  await page.getByLabel('Tamper request').check();
  await page.getByLabel('User role').selectOption('manager');
  await expect(page.getByRole('alert').filter({ hasText: /\S/ })).toHaveCount(
    0,
  );
  await expect(page.getByRole('gridcell', { name: 'Luis' })).toBeVisible();
});
