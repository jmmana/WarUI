import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('computes a delta and deep mode ignores new instances', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A03-F20/');
  const summary = page.getByRole('status', { name: 'Delta summary' });
  await page.getByRole('button', { name: 'Apply snapshot' }).click();
  await expect(summary).toHaveText(
    'Added 0, updated 25, removed 0, unchanged 475',
  );
  await page.getByLabel('deltaMode').selectOption('reference');
  await page.getByRole('button', { name: 'Apply snapshot' }).click();
  await expect(summary).toHaveText(
    'Added 0, updated 500, removed 0, unchanged 0',
  );
});
