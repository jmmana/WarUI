import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('a fling with debounce makes at most two requests', async ({ page }) => {
  await page.goto('/components/grid/GRID-A04-F15/');
  const log = page.getByRole('log', { name: 'Request log' });
  const count = page.getByRole('status', { name: 'Request count' });
  await expect(count).toHaveText('Requests: 1');
  await page.getByRole('button', { name: 'Simulate fling' }).click();
  await expect(log).toContainText('startIndex 99990', { timeout: 10000 });
  await expect(count).toHaveText(/^Requests: [12]$/);
  await expect(page.getByRole('grid', { name: 'People' })).toBeVisible();
});

test('without debounce a fling makes dozens of requests', async ({ page }) => {
  await page.goto('/components/grid/GRID-A04-F15/');
  const log = page.getByRole('log', { name: 'Request log' });
  await page.getByLabel('Debounce (ms)').selectOption('0');
  await page.getByRole('button', { name: 'Simulate fling' }).click();
  await expect(log).toContainText('startIndex 99990', { timeout: 10000 });
  await expect(log).toContainText('cancelled');
  const text = await page
    .getByRole('status', { name: 'Request count' })
    .innerText();
  expect(Number(text.replace('Requests: ', ''))).toBeGreaterThan(10);
});

test('keyboard paging is not debounced', async ({ page }) => {
  await page.goto('/components/grid/GRID-A04-F15/');
  const log = page.getByRole('log', { name: 'Request log' });
  await page.getByRole('button', { name: 'Page Down' }).click();
  await expect(log).toContainText('startIndex 10, endIndex 20');
});
