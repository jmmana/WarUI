import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('One AST across client, server and infinite modes', async ({ page }) => {
  await page.goto('/components/grid/GRID-A05-F23/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByLabel('Data mode').selectOption('infinite');
  await expect(page.getByRole('status', { name: 'Current mode' })).toHaveText('infinite');
  await expect(page.getByRole('status', { name: 'Query changes' })).toHaveText('0');
  await page.getByRole('button', { name: 'Compare results across modes' }).click();
  await expect(page.getByRole('status', { name: 'Compare result' })).toContainText('Match');
});
