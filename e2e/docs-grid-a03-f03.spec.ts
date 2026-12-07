import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('shows no-rows and no-match overlays and keeps headers focusable', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A03-F03/');
  const status = page.getByRole('status', { name: 'Overlay' });
  const table = page.getByRole('grid', { name: 'Orders' });
  await expect(status).toHaveText('No rows to show');
  await page.getByRole('grid', { name: 'Orders' }).getByRole('columnheader', { name: 'name' }).focus();
  await expect(
    page.getByRole('grid', { name: 'Orders' }).getByRole('columnheader', { name: 'name' }),
  ).toBeFocused();
  await page.getByLabel('No-rows message').fill('No orders yet');
  await expect(status).toHaveText('No orders yet');
  await page.getByRole('button', { name: 'Load 5 rows' }).click();
  await expect(status).toHaveText('');
  await expect(table).toHaveAttribute('aria-rowcount', '6');
  await page.getByLabel('Quick filter').fill('zzz');
  await expect(status).toHaveText('No rows match the current filter');
  await page.getByLabel('Quick filter').fill('');
  await page.getByRole('button', { name: 'Clear all rows' }).click();
  await expect(status).toHaveText('No orders yet');
  await page.getByLabel('suppressNoRowsOverlay').check();
  await expect(status).toHaveText('');
});
