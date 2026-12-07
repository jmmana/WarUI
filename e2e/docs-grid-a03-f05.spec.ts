import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('binds only the latest region and logs superseded requests as cancelled', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A03-F05/');
  const status = page.getByRole('status', { name: 'Load status' });
  const log = page.getByRole('log', { name: 'Event log' });
  const table = page.getByRole('grid', { name: 'Orders' });
  await expect(status).toHaveText('Loaded 3 rows');
  await expect(table).toHaveAttribute('aria-busy', 'false');
  // Both changes in one task, so the US request is still pending on slow hosts.
  await page.getByLabel('Region').evaluate((el: HTMLSelectElement) => {
    for (const value of ['US', 'APAC']) {
      el.value = value;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
  await expect(status).toHaveText('Loaded 5 rows');
  await expect(log).toContainText('US: cancelled');
  await expect(log).not.toContainText('US: loaded');
  await expect(
    table.getByRole('gridcell', { name: 'APAC order 1' }),
  ).toBeVisible();
});
