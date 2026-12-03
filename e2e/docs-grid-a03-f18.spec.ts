import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('removes rows by id, cleans selection and shows the empty overlay', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A03-F18/');
  const count = page.getByRole('status', { name: 'Row count' });
  const selection = page.getByRole('status', { name: 'Selection' });
  const result = page.getByRole('status', { name: 'Transaction result' });
  await expect(count).toHaveText('Rows: 200');
  await expect(selection).toHaveText('Selected: 5');
  await page.getByRole('button', { name: 'Remove selected' }).click();
  await expect(count).toHaveText('Rows: 195');
  await expect(selection).toHaveText('Selected: 0');
  await expect(result).toHaveText('5 rows removed, 0 missing');
  await expect(page.getByRole('status', { name: 'Announcement' })).toHaveText(
    '5 rows removed',
  );
  await page.getByLabel('Ids to remove').fill('ticket-100, ticket-9999');
  await page.getByRole('button', { name: 'Remove ids' }).click();
  await expect(result).toHaveText('1 rows removed, 1 missing');
  await expect(count).toHaveText('Rows: 194');
  await page.getByRole('button', { name: 'Remove all rows' }).click();
  await expect(count).toHaveText('Rows: 0');
  await expect(page.getByRole('status', { name: 'Overlay' })).toHaveText(
    'No rows to show',
  );
});
