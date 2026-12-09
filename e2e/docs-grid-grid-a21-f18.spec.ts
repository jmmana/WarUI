import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Named saved views', async ({ page }) => {
  await page.goto('/components/grid/GRID-A21-F18/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByRole('columnheader', { name: /Name/ }).first().click();
  await page.getByRole('button', { name: 'Save current as view' }).click();
  await expect(page.getByRole('status', { name: 'Saved views' })).toHaveText('View 1');
  await page.getByRole('button', { name: 'Save duplicate name' }).click();
  await expect(page.getByRole('status', { name: 'View error' })).toHaveText('VIEW_NAME_TAKEN');
  await page.getByRole('button', { name: 'Rename last view' }).click();
  await expect(page.getByRole('status', { name: 'Saved views' })).toHaveText('View 1 renamed');
  await page.getByRole('button', { name: 'Make first view default' }).click();
  await page.getByRole('button', { name: 'Clear sort then apply default' }).click();
  await expect(page.getByRole('columnheader', { name: /Name/ }).first()).toHaveAttribute('aria-sort', 'ascending');
});
