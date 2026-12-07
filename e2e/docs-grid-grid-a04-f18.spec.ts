import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('does not retry a 400 error and fails immediately', async ({ page }) => {
  await page.goto('/components/grid/GRID-A04-F18/');
  await page.getByLabel('Failure rate (%)').fill('100');
  await page.getByLabel('Error type').selectOption('400');
  await page.getByRole('button', { name: 'Load rows' }).click();
  await expect(page.getByRole('status', { name: 'Load result' })).toHaveText(
    'Failed after 1 attempt: HTTP 400',
  );
  await expect(
    page.getByRole('log', { name: 'Retry log' }).getByRole('listitem'),
  ).toHaveCount(0);
});

test('retries a 500 with growing delays before failing', async ({ page }) => {
  await page.goto('/components/grid/GRID-A04-F18/');
  await page.getByLabel('Failure rate (%)').fill('100');
  await page.getByLabel('Error type').selectOption('500');
  await page.getByLabel('maxAttempts').fill('2');
  await page.getByLabel('Jitter').uncheck();
  await page.getByRole('button', { name: 'Load rows' }).click();
  const log = page.getByRole('log', { name: 'Retry log' });
  await expect(log).toContainText('attempt 2 in 100ms');
  await expect(log).toContainText('attempt 3 in 200ms');
  await expect(page.getByRole('status', { name: 'Load result' })).toHaveText(
    'Failed after 3 attempts: HTTP 500',
  );
});

test('loads rows into the grid when nothing fails', async ({ page }) => {
  await page.goto('/components/grid/GRID-A04-F18/');
  await page.getByLabel('Failure rate (%)').fill('0');
  await page.getByRole('button', { name: 'Load rows' }).click();
  await expect(page.getByRole('status', { name: 'Load result' })).toHaveText(
    'Loaded 50 rows',
  );
  await expect(page.getByRole('grid', { name: 'People' })).toHaveAttribute(
    'aria-rowcount',
    '51',
  );
});
