import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('copies the selected range as TSV with headers', async ({ page }) => {
  await page.goto('/components/grid/GRID-A12-F08/');
  await page.getByRole('button', { name: 'Select orders block' }).click();
  await page.getByRole('button', { name: 'Copy range' }).click();
  await expect(page.getByRole('status', { name: 'Copy result' })).toHaveText(
    'Copied 3 rows by 4 columns',
  );
  const plain = page.getByLabel('Plain text preview');
  await expect(plain).toHaveValue(
    /Order\tDate\tAmount\tPaid\n1001\t2024-03-01/,
  );
  await expect(page.getByLabel('HTML preview')).toHaveValue(/<table>/);
});
