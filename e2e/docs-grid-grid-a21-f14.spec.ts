import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Debounced auto-save', async ({ page }) => {
  await page.goto('/components/grid/GRID-A21-F14/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByLabel('Debounce').selectOption('100');
  await page.getByRole('columnheader', { name: /Name/ }).first().click();
  await expect(page.getByRole('log', { name: 'Auto-save log' })).toContainText('saved');
  await page.getByRole('columnheader', { name: /Age/ }).first().click();
  await page.getByRole('button', { name: 'Flush now' }).click();
  await expect(page.getByRole('log', { name: 'Auto-save log' }).getByRole('listitem')).toHaveCount(2);
});
