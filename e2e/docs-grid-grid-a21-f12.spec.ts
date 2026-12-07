import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('State change events with source and diff', async ({ page }) => {
  await page.goto('/components/grid/GRID-A21-F12/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByRole('columnheader', { name: /Name/ }).first().click();
  await expect(page.getByRole('log', { name: 'State change log' })).toContainText('user sort');
  await page.getByRole('button', { name: 'Apply width via API' }).click();
  await expect(page.getByRole('log', { name: 'State change log' })).toContainText('api columns');
});
