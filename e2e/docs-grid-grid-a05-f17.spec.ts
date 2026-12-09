import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Reference parameterized SQL translator', async ({ page }) => {
  await page.goto('/components/grid/GRID-A05-F17/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByLabel('Name contains').fill('an');
  await expect(page.getByRole('status', { name: 'Parameters' })).toContainText('%an%');
  await expect(page.getByText('LOWER("full_name") LIKE LOWER($1)')).toBeVisible();
  await page.getByLabel('Dialect').selectOption('mssql');
  await expect(page.getByText('[full_name]').first()).toBeVisible();
  await page.getByRole('columnheader', { name: /Name/ }).first().click();
  await expect(page.getByText(/ORDER BY .*full_name/).first()).toBeVisible();
});
