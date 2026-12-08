import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('AST diff and change provenance', async ({ page }) => {
  await page.goto('/components/grid/GRID-A05-F26/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByRole('columnheader', { name: /Name/ }).first().click();
  await expect(page.getByRole('log', { name: 'Query change log' })).toContainText('ui');
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByRole('log', { name: 'Query change log' })).toContainText('undo');
});
