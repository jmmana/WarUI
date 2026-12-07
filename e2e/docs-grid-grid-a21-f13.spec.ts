import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Reset to default and dirty detection', async ({ page }) => {
  await page.goto('/components/grid/GRID-A21-F13/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await expect(page.getByRole('status', { name: 'Dirty state' })).toHaveText('Clean');
  await page.getByRole('columnheader', { name: /Name/ }).first().click();
  await expect(page.getByRole('status', { name: 'Dirty state' })).toHaveText('Dirty');
  await page.getByRole('button', { name: 'Set baseline' }).click();
  await expect(page.getByRole('status', { name: 'Dirty state' })).toHaveText('Clean');
  await page.getByRole('button', { name: 'Reset to default' }).click();
  await expect(page.getByRole('status', { name: 'Dirty state' })).toHaveText('Dirty');
});
