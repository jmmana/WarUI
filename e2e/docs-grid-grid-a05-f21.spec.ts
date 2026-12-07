import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Reference GraphQL translator with variables', async ({ page }) => {
  await page.goto('/components/grid/GRID-A05-F21/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  const hash = page.getByRole('status', { name: 'Document hash' });
  const before = await hash.textContent();
  await page.getByLabel('Name contains').fill('zz');
  await expect(page.getByText('"value": "zz"')).toBeVisible();
  expect(await hash.textContent()).toBe(before);
  await page.getByLabel('Convention').selectOption('relay');
  await expect(page.getByText('pageInfo').first()).toBeVisible();
  await page.getByRole('columnheader', { name: /Name/ }).first().click();
  await expect(page.getByText('"direction": "ASC"').first()).toBeVisible();
});
