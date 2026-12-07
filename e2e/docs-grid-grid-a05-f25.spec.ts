import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Translator conformance kit', async ({ page }) => {
  await page.goto('/components/grid/GRID-A05-F25/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByRole('button', { name: 'Run in browser' }).click();
  await expect(page.getByRole('status', { name: 'Conformance result' })).toContainText('0 failed');
  await page.getByLabel('Category').selectOption('sort');
  await page.getByRole('button', { name: 'Run in browser' }).click();
  await expect(page.getByText('clientEvaluator').first()).toBeVisible();
});
