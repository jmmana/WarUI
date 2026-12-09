import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('auto-height grid tracks rows, pagination and layout switch', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A25-F12/');
  const banner = page.getByRole('status', { name: 'Layout banner' });
  await expect(banner).toContainText('within the auto-height threshold');
  await expect(page.getByRole('grid', { name: 'People' })).toHaveAttribute(
    'aria-rowcount',
    '6',
  );
  await page
    .getByRole('spinbutton', { name: 'Row count', exact: true })
    .fill('300');
  await expect(banner).toContainText('300 rows');
  await page.getByRole('checkbox', { name: 'Pagination', exact: true }).check();
  await expect(banner).toContainText('within the auto-height threshold');
  await page
    .getByRole('combobox', { name: 'Layout', exact: true })
    .selectOption('fixed');
  await expect(
    page.getByRole('status', { name: 'Row count (ARIA)' }),
  ).toContainText('aria-rowcount 11');
});
