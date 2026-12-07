import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Saved views with versioned envelopes', async ({ page }) => {
  await page.goto('/components/grid/GRID-A05-F14/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByRole('button', { name: 'Save current as view' }).click();
  await expect(page.getByRole('status', { name: 'Saved views' })).toHaveText('View 1');
  await page.getByRole('button', { name: 'Load last view' }).click();
  await expect(page.getByRole('status', { name: 'Load result' })).toHaveText('Loaded');
});
