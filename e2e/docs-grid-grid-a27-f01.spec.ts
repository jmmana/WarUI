import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('AI off by default and explicit opt-in', async ({ page }) => {
  await page.goto('/components/grid/GRID-A27-F01/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await expect(page.getByRole('status', { name: 'AI state' })).toHaveText(
    'disabled',
  );
  await expect(page.getByRole('button', { name: 'Ask AI' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Ask the provider' }).click();
  await expect(page.getByRole('status', { name: 'Provider calls' })).toHaveText(
    '0',
  );
  await page.getByLabel('Enable AI').check();
  await expect(page.getByRole('button', { name: 'Ask AI' })).toHaveCount(1);
  await page.getByLabel('Enable AI').uncheck();
  await expect(page.getByRole('button', { name: 'Ask AI' })).toHaveCount(0);
});
