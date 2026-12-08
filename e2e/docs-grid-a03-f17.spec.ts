import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('updates rows by id and re-sorts them', async ({ page }) => {
  await page.goto('/components/grid/GRID-A03-F17/');
  const status = page.getByRole('status', { name: 'Transaction report' });
  await page.getByRole('button', { name: 'Apply update' }).click();
  await expect(status).toContainText('Updated 50 rows, 0 missing');
  await expect(status).toContainText('First row: Instrument 1');
  await page.getByLabel('Update the sorted field').check();
  await page.getByRole('button', { name: 'Apply update' }).click();
  await expect(status).toContainText('First row: Instrument 51');
  await page.getByRole('button', { name: 'Update unknown id' }).click();
  await expect(status).toContainText('Updated 0 rows, 1 missing');
});
