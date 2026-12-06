import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('prefetches blocks ahead and issues none when set to 0', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A04-F06/');
  const log = page.getByRole('log', { name: 'Request log' });
  await page.getByLabel('Latency (ms)').selectOption('0');
  await expect(log).toContainText('visible: startIndex 0');
  await expect(log).toContainText('prefetch: startIndex 10');
  await page.getByRole('button', { name: 'Page Down' }).click();
  await expect(log).toContainText('prefetch: startIndex 20');
  await expect(page.getByRole('grid', { name: 'People' })).toBeVisible();
  await page.getByLabel('Prefetch blocks').selectOption('0');
  await expect(log).toContainText('visible: startIndex 0');
  await expect(log.getByText(/prefetch: startIndex/)).toHaveCount(0);
  await expect(page.getByRole('status', { name: 'Prefetch count' })).toHaveText(
    'Prefetch requests: 0',
  );
});
