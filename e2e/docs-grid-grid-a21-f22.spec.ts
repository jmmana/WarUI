import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Shared and scoped views with permissions metadata', async ({ page }) => {
  await page.goto('/components/grid/GRID-A21-F22/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByRole('button', { name: 'Create personal view' }).click();
  await page.getByRole('button', { name: 'Create read-only team view' }).click();
  await page.getByRole('button', { name: 'Update team view' }).click();
  await expect(page.getByRole('status', { name: 'Scope error' })).toHaveText('VIEW_READ_ONLY');
  await page.getByRole('button', { name: 'Copy team view' }).click();
  await expect(page.getByRole('status', { name: 'Views by scope' })).toContainText('personal:Team overview (copy) (copy)');
  await page.getByRole('button', { name: 'Publish personal view globally' }).click();
  await expect(page.getByRole('status', { name: 'Views by scope' })).toContainText('global:My view');
});
