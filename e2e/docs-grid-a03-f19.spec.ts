import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('applies a mixed transaction in one render and reports rejects', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A03-F19/');
  await page.getByLabel('Include an invalid entry').check();
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page.getByRole('status', { name: 'Row count' })).toHaveText(
    'Rows: 100',
  );
  await expect(page.getByRole('status', { name: 'Render count' })).toHaveText(
    'Renders: 1',
  );
  await expect(
    page.getByRole('status', { name: 'Transaction result' }),
  ).toHaveText('added 1, updated 1, removed 1, missing 1, rejected 2');
  await expect(page.getByRole('status', { name: 'Announcement' })).toHaveText(
    '1 added, 1 updated, 1 removed',
  );
});
