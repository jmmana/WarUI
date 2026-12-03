import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('re-renders only the changed row on an immutable replacement', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A03-F09/');
  const report = page.getByRole('status', { name: 'Render report' });
  await expect(report).toHaveText('Rows re-rendered: 200');
  await page.getByRole('button', { name: 'Update 1 row immutably' }).click();
  await expect(report).toHaveText('Rows re-rendered: 1');
  await page
    .getByRole('button', {
      name: 'Replace the whole array with identical copies',
    })
    .click();
  await expect(report).toHaveText('Rows re-rendered: 0');
  await page.getByLabel('Use getRowId').uncheck();
  await page.getByRole('button', { name: 'Update 1 row immutably' }).click();
  await expect(report).toHaveText('Rows re-rendered: 200');
});
