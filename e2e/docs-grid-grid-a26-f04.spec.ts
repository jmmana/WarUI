import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Grid sync groups', async ({ page }) => {
  await page.goto('/components/grid/GRID-A26-F04/');
  await expect(page.getByRole('grid', { name: 'First grid' })).toHaveAttribute('aria-rowcount', /\d+/);
  await expect(page.getByRole('status', { name: 'Group members' })).toHaveText('first, second');
  await page.getByRole('button', { name: 'Select row 5 in first grid' }).click();
  await expect(page.getByRole('status', { name: 'Second grid selection' })).toHaveText('1');
  await page.getByRole('button', { name: 'Second grid leaves the group' }).click();
  await expect(page.getByRole('status', { name: 'Group members' })).toHaveText('first');
  await page.getByRole('button', { name: 'Select row 9 in first grid' }).click();
  await expect(page.getByRole('status', { name: 'Second grid selection' })).toHaveText('1');
});
