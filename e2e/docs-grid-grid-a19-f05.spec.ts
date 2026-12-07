import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('controls pagination from an external toolbar and logs sources', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A19-F05/');
  const status = page.getByRole('status', { name: 'Pagination state' });
  const log = page.getByRole('log', { name: 'Event log' });
  await expect(status).toHaveText('Page 1 of 10, 500 rows');
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(status).toHaveText('Page 2 of 10, 500 rows');
  await expect(log).toContainText('api: page 1 -> 2');
  await page.getByRole('button', { name: 'Go to page 5' }).click();
  await expect(status).toHaveText('Page 5 of 10, 500 rows');
  await page.getByRole('button', { name: 'Last' }).click();
  await expect(status).toHaveText('Page 10 of 10, 500 rows');
  await page.getByRole('button', { name: 'Clear event log' }).click();
  await expect(log.getByRole('listitem')).toHaveCount(0);
  await page.getByLabel('Show built-in pager').check();
  await expect(status).toHaveText('Page 1 of 10, 500 rows');
  await page.getByRole('button', { name: 'Built-in next' }).click();
  await expect(status).toHaveText('Page 2 of 10, 500 rows');
  await expect(log).toContainText('ui: page 1 -> 2');
});
