import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('filters tickets from the filter row and restores them', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A10-F01/');
  const status = page.getByRole('status', { name: 'Filter result' });
  const grid = page.getByRole('grid', { name: 'Tickets' });
  await expect(status).toHaveText('200 of 200 rows');
  await expect(grid.getByRole('searchbox')).toHaveCount(4);
  await expect(page.getByRole('searchbox', { name: 'ID filter' })).toHaveCount(
    0,
  );
  const priority = page.getByRole('searchbox', { name: 'Priority filter' });
  await priority.fill('urgent');
  await expect(status).toHaveText('50 of 200 rows');
  await expect(
    grid.getByRole('gridcell', { name: 'urgent' }).first(),
  ).toBeVisible();
  await page.getByRole('searchbox', { name: 'Owner filter' }).fill('zzz');
  await expect(status).toHaveText('0 of 200 rows');
  await expect(
    page.getByText('No rows match the current filter'),
  ).toBeVisible();
  await page.getByRole('searchbox', { name: 'Owner filter' }).fill('');
  await priority.fill('');
  await expect(status).toHaveText('200 of 200 rows');
});

test('toggles enableFiltering and showFilterRow', async ({ page }) => {
  await page.goto('/components/grid/GRID-A10-F01/');
  const status = page.getByRole('status', { name: 'Filter result' });
  const grid = page.getByRole('grid', { name: 'Tickets' });
  await page.getByRole('searchbox', { name: 'Priority filter' }).fill('urgent');
  await expect(status).toHaveText('50 of 200 rows');
  await page.getByLabel('Show filter row').uncheck();
  await expect(grid.getByRole('searchbox')).toHaveCount(0);
  await expect(status).toHaveText('50 of 200 rows');
  await page.getByLabel('Show filter row').check();
  await page.getByLabel('Enable filtering').uncheck();
  await expect(grid.getByRole('searchbox')).toHaveCount(0);
  await expect(status).toHaveText('200 of 200 rows');
  await page.getByLabel('Enable filtering').check();
  await page.getByLabel('Subject filterable').uncheck();
  await expect(
    page.getByRole('searchbox', { name: 'Subject filter' }),
  ).toHaveCount(0);
});
