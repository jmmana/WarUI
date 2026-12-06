import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('detects the fixed-width manifest only after registration', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A20-F24/');
  await page.getByRole('button', { name: 'Load sample manifest' }).click();
  await expect(
    page.getByRole('alert').filter({ hasText: 'Unsupported file type' }),
  ).toContainText('CSV');
  await page.getByLabel('Register fixed-width parser').check();
  await page.getByRole('button', { name: 'Load sample manifest' }).click();
  await expect(page.getByText('2 rows, 1 valid, 1 invalid')).toBeVisible();
});
