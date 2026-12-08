import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Reference OData translator', async ({ page }) => {
  await page.goto('/components/grid/GRID-A05-F20/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByLabel('Name contains').fill("o'b");
  await expect(page.getByText("tolower('o''b')").first()).toBeVisible();
  await expect(page.getByRole('status', { name: 'Encoded query' })).toContainText('%24filter=');
  await page.getByRole('columnheader', { name: /Age/ }).first().click();
  await expect(page.getByText('$orderby=age asc').first()).toBeVisible();
});
