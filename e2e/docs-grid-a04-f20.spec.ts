import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('discards late responses from an older filter', async ({ page }) => {
  await page.goto('/components/grid/GRID-A04-F20/');
  const status = page.getByRole('status', { name: 'Displayed filter' });
  await page.getByRole('button', { name: 'Rapid filter changes' }).click();
  await expect(status).toHaveText('Showing filter: ABC', { timeout: 8000 });
  const log = page.getByRole('log', { name: 'Response log' });
  await expect(log).toContainText('discarded: staleModel', { timeout: 8000 });
  await expect(status).toHaveText('Showing filter: ABC');
  await expect(
    page.getByRole('grid', { name: 'Results' }).getByRole('row'),
  ).toHaveCount(5);
});
