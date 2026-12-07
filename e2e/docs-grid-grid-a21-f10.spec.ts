import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Partial state restore and slice selection', async ({ page }) => {
  await page.goto('/components/grid/GRID-A21-F10/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByRole('columnheader', { name: /Name/ }).first().click();
  await page.getByRole('button', { name: 'Apply columns only' }).click();
  await expect(page.getByRole('status', { name: 'Partial restore result' })).toHaveText('merge: sort entries 1');
  await page.getByLabel('Mode').selectOption('replace');
  await page.getByRole('button', { name: 'Apply columns only' }).click();
  await expect(page.getByRole('status', { name: 'Partial restore result' })).toHaveText('replace: sort entries 0');
});
