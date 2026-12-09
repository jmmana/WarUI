import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Atomic command batches', async ({ page }) => {
  await page.goto('/components/grid/GRID-A27-F11/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByRole('button', { name: 'Run failing atomic batch' }).click();
  await expect(page.getByRole('status', { name: 'Batch steps' })).toHaveText(
    'skipped,failed',
  );
  await expect(
    page.getByRole('columnheader', { name: /Age/ }).first(),
  ).not.toHaveAttribute('aria-sort', 'descending');
  await page.getByRole('button', { name: 'Run good batch' }).click();
  await expect(page.getByRole('status', { name: 'Batch steps' })).toHaveText(
    'applied,applied',
  );
  await expect(page.getByRole('status', { name: 'Confirmations' })).toHaveText(
    '1',
  );
  await page.getByRole('button', { name: 'Undo batch' }).click();
  await expect(
    page.getByRole('columnheader', { name: /Age/ }).first(),
  ).not.toHaveAttribute('aria-sort', 'descending');
});
