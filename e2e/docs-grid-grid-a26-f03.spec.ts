import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Cancelable before-events', async ({ page }) => {
  await page.goto('/components/grid/GRID-A26-F03/');
  await expect(page.getByRole('grid', { name: 'First grid' })).toHaveAttribute('aria-rowcount', /\d+/);
  const result = page.getByRole('status', { name: 'Sort result' });
  await page.getByRole('button', { name: 'Sort Age descending (guarded)' }).click();
  await expect(result).toHaveText('applied desc');
  await page.getByLabel('Coerce direction to asc').check();
  await page.getByRole('button', { name: 'Sort Age descending (guarded)' }).click();
  await expect(result).toHaveText('applied asc');
  await page.getByLabel('Veto sort changes (async)').check();
  await page.getByRole('button', { name: 'Sort Age descending (guarded)' }).click();
  await expect(result).toHaveText('cancelled');
  await page.getByLabel('Veto sort changes (async)').uncheck();
  await page.getByLabel('Handler never resolves').check();
  await page.getByRole('button', { name: 'Sort Age descending (guarded)' }).click();
  await expect(result).toHaveText('applied asc');
});
