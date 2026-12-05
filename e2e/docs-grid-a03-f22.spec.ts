import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('applies emissions, shows errors and swaps sources', async ({ page }) => {
  await page.goto('/components/grid/GRID-A03-F22/');
  const info = page.getByRole('status', { name: 'Source status' });
  await page.getByRole('button', { name: 'Emit', exact: true }).click();
  await expect(info).toContainText('Source A: ready, 1 rows');
  await page.getByRole('button', { name: 'Emit an error' }).click();
  await expect(page.getByRole('alert', { name: 'Error overlay' })).toHaveText(
    'Stream failed',
  );
  await page.getByLabel('Use source B').check();
  await page.getByRole('button', { name: 'Emit', exact: true }).click();
  await expect(info).toContainText('Source B: ready, 2 rows');
});
