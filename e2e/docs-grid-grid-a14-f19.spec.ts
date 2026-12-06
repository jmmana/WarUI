import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('shows the edit event sequence and honours vetoes and setValue', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A14-F19/');
  const log = page.getByRole('log', { name: 'Event timeline' });
  const items = log.getByRole('listitem');
  const status = page.getByRole('status', { name: 'Edit status' });

  await page.getByRole('button', { name: 'Start edit' }).click();
  await page.getByLabel('Editor value', { exact: true }).fill('ada');
  await page.getByRole('button', { name: 'Commit' }).click();
  await expect(items).toHaveCount(5);
  await expect(items.nth(0)).toContainText('beforeEditStart');
  await expect(items.nth(4)).toContainText('editEnd');

  await page.getByRole('button', { name: 'Clear log' }).click();
  await page
    .getByLabel('Cancel every edit start on column name', { exact: true })
    .check();
  await page.getByRole('button', { name: 'Start edit' }).click();
  await expect(items).toHaveCount(1);
  await expect(status).toContainText('prevented');

  await page.getByRole('button', { name: 'Clear log' }).click();
  await page
    .getByLabel('Cancel every edit start on column name', { exact: true })
    .uncheck();
  await page
    .getByLabel('Change the value in onBeforeCommit', { exact: true })
    .check();
  await page.getByRole('button', { name: 'Start edit' }).click();
  await page.getByLabel('Editor value', { exact: true }).fill('grace');
  await page.getByRole('button', { name: 'Commit' }).click();
  await expect(log).toContainText('GRACE');
});
