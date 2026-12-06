import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('fills the parent and warns on collapse and on the missing min-height fix', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A25-F13/');
  const status = page.getByRole('status', { name: 'Layout status' });
  const alert = page.getByRole('alert');
  const height = page.getByLabel('Container height');
  await expect(status).toContainText('100000 rows');
  await expect(page.getByRole('grid', { name: 'People' })).toBeVisible();
  await height.fill('0');
  await expect(alert).toContainText('zero height');
  await height.fill('360');
  await expect(alert).toHaveText('');
  await page.getByLabel('Apply min-height: 0').uncheck();
  await height.fill('150');
  await expect(alert).toContainText('min-height: 0');
});
