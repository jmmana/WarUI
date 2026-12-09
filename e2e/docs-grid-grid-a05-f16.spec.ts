import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Forward-version and unknown-node handling', async ({ page }) => {
  await page.goto('/components/grid/GRID-A05-F16/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByLabel('Client AST version').selectOption('4');
  await expect(page.getByRole('alert')).toContainText('UNSUPPORTED_VERSION');
  await page.getByLabel('Client AST version').selectOption('1');
  await page.getByLabel('Inject unknown node kind').check();
  await expect(page.getByRole('alert')).toContainText('UNKNOWN_NODE_KIND');
});
