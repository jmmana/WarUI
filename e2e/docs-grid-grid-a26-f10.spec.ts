import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Custom cell types registry', async ({ page }) => {
  await page.goto('/components/grid/GRID-A26-F10/');
  await expect(page.getByRole('grid', { name: 'First grid' })).toHaveAttribute('aria-rowcount', /\d+/);
  await expect(page.getByRole('status', { name: 'First grid formats 1234' })).toHaveText('$1234');
  await page.getByRole('button', { name: 'Override money in first grid' }).click();
  await expect(page.getByRole('status', { name: 'First grid formats 1234' })).toHaveText('EUR 1234');
  await expect(page.getByRole('status', { name: 'Second grid formats 1234' })).toHaveText('$1234');
  await page.getByRole('button', { name: 'Use unknown type' }).click();
  await expect(page.getByRole('log', { name: 'Registry warnings' })).toContainText('unknown cell type "fancy"');
});
