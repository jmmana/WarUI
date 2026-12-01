import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('evicts the least recently used block and refetches it on return', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A04-F05/');
  const strip = page.getByRole('list', { name: 'Block cache' });
  const log = page.getByRole('log', { name: 'Eviction log' });
  await expect(strip.getByRole('listitem')).toHaveText('Block 0: loaded');
  const next = page.getByRole('button', { name: 'Next block' });
  for (let i = 0; i < 6; i++) await next.click();
  await expect(log).toContainText('Block 0 evicted');
  await expect(strip).toContainText('Block 0: evicted');
  await page.getByRole('button', { name: 'Go to block 0' }).click();
  await expect(strip).toContainText('Block 0: loaded');
});

test('keeps a protected block cached', async ({ page }) => {
  await page.goto('/components/grid/GRID-A04-F05/');
  const log = page.getByRole('log', { name: 'Eviction log' });
  const strip = page.getByRole('list', { name: 'Block cache' });
  await page
    .getByRole('checkbox', { name: 'Protect block containing focused cell' })
    .check();
  const next = page.getByRole('button', { name: 'Next block' });
  for (let i = 0; i < 7; i++) await next.click();
  await expect(log).toContainText('Block 1 evicted');
  await expect(strip).toContainText('Block 0: loaded');
});
