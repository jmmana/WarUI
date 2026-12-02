import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('reports full-dataset aria counts', async ({ page }) => {
  await page.goto('/components/grid/GRID-A23-F05/');
  const inspector = page.getByRole('status', { name: 'Attribute inspector' });
  await expect(inspector).toHaveText('aria-rowcount: 10001, aria-colcount: 25');
  await page.getByLabel('Dataset size').selectOption('50');
  await expect(inspector).toHaveText('aria-rowcount: 51, aria-colcount: 25');
  await page.getByLabel('Header levels').selectOption('2');
  await expect(inspector).toHaveText('aria-rowcount: 52, aria-colcount: 25');
  await page.getByLabel('Dataset size').selectOption('unknown');
  await expect(inspector).toHaveText('aria-rowcount: -1, aria-colcount: 25');
  await page.getByLabel('Hide 3 columns').check();
  await expect(inspector).toHaveText('aria-rowcount: -1, aria-colcount: 22');
});
