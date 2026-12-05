import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('the three update methods fire the right events', async ({ page }) => {
  await page.goto('/components/grid/GRID-A03-F15/');
  const log = page.getByRole('status', { name: 'Event log' });
  const row = page.getByRole('status', { name: 'Row' });
  await page.getByRole('button', { name: 'updateData (silent)' }).click();
  await expect(row).toHaveText('c3: Customer 3 / silent');
  await expect(log).toHaveText('');
  await page.getByRole('button', { name: 'setDataValue (status)' }).click();
  await expect(row).toHaveText('c3: Customer 3 / active');
  await expect(log).toHaveText('cell c3.status api');
  await page.getByRole('button', { name: 'setData (replace)' }).click();
  await expect(row).toHaveText('c3: Replaced / replaced');
  await expect(log).toHaveText('cell c3.status api | row c3 setData');
});
