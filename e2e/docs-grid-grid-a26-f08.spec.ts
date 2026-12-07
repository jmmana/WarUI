import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Linked master and detail grids', async ({ page }) => {
  await page.goto('/components/grid/GRID-A26-F08/');
  await expect(page.getByRole('grid', { name: 'First grid' })).toHaveAttribute('aria-rowcount', /\d+/);
  const state = page.getByRole('status', { name: 'Detail state' });
  await expect(page.getByRole('status', { name: 'Empty template' })).toHaveText('Select a row to see its orders');
  await page.getByRole('button', { name: 'Select slow row 1' }).click();
  await page.getByRole('button', { name: 'Select fast row 2' }).click();
  await expect(state).toHaveText('loaded');
  await expect(page.getByRole('grid', { name: 'Detail grid' })).toHaveAttribute('aria-rowcount', '4');
  await page.getByLabel('Resolver fails').check();
  await page.getByRole('button', { name: 'Select slow row 1' }).click();
  await expect(state).toHaveText('error', { timeout: 10000 });
  await page.getByLabel('Resolver fails').uncheck();
  await page.getByRole('button', { name: 'Retry detail' }).click();
  await expect(state).toHaveText('loaded', { timeout: 10000 });
  await page.getByRole('button', { name: 'Clear selection' }).click();
  await expect(state).toHaveText('empty');
});
