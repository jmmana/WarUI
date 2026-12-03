import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('shows one total per currency and a single total for a fixed code', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A24-F06/');
  const totals = page.getByRole('list', { name: 'Totals' });
  await expect(totals.getByRole('listitem')).toHaveCount(4);
  await expect(totals).toContainText('BHD');
  await page.getByLabel('Per-row currency field').uncheck();
  await expect(totals.getByRole('listitem')).toHaveCount(1);
  await page.getByLabel('currencySign').selectOption('accounting');
  await expect(page.getByRole('table', { name: 'Expenses' })).toBeVisible();
});
