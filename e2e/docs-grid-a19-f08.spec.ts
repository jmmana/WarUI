import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('sums per-row heights and rescales with density', async ({ page }) => {
  await page.goto('/components/grid/GRID-A19-F08/');
  const status = page.getByRole('status', { name: 'Row heights' });
  await expect(status).toHaveText('Total height: 8640 px');
  await expect(
    page.getByRole('region', { name: 'Product catalogue' }),
  ).toBeVisible();
  await page.getByLabel('Row density').selectOption('compact');
  await expect(status).toHaveText('Total height: 7360 px');
  await page.getByLabel('Use getRowHeight callback').uncheck();
  await expect(status).toHaveText('Total height: 5600 px');
  await page.getByLabel('Row density').selectOption('comfortable');
  await expect(status).toHaveText('Total height: 8800 px');
});
