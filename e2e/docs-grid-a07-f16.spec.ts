import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('refreshes only the updated custom cell', async ({ page }) => {
  await page.goto('/components/grid/GRID-A07-F16/');
  const status = page.getByRole('status', { name: 'Render count' });
  const table = page.getByRole('table', { name: 'Users' });
  await expect(status).toHaveText('Renders: 3');
  await expect(table).toContainText('online');
  await page.getByRole('button', { name: "Update Ada's status" }).click();
  await expect(status).toHaveText('Renders: 4');
  await expect(table).toContainText('away');
});
