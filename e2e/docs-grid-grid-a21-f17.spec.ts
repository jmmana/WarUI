import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Server persistence adapter with conflict handling', async ({ page }) => {
  await page.goto('/components/grid/GRID-A21-F17/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByRole('button', { name: 'Save state' }).click();
  await expect(page.getByRole('status', { name: 'Adapter result' })).toHaveText('saved');
  await page.getByRole('button', { name: 'Another client saves' }).click();
  await page.getByRole('button', { name: 'Save state' }).click();
  await expect(page.getByRole('status', { name: 'Adapter result' })).toHaveText('server-wins');
  await page.getByLabel('Offline').check();
  await page.getByRole('button', { name: 'Save state' }).click();
  await expect(page.getByRole('status', { name: 'Adapter result' })).toHaveText('queued');
  await page.getByRole('button', { name: 'Reconnect and flush' }).click();
  await expect(page.getByRole('status', { name: 'Adapter result' })).toHaveText('flushed');
});
