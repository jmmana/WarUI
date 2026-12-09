import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Editable AST preview before apply', async ({ page }) => {
  await page.goto('/components/grid/GRID-A27-F15/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page
    .getByRole('button', { name: 'Preview: age over 40 and sort by name' })
    .click();
  await expect(
    page.getByRole('status', { name: 'Preview chips' }),
  ).toContainText('age gt 40');
  await expect(
    page.getByRole('columnheader', { name: /Name/ }).first(),
  ).toHaveAttribute('aria-sort', 'none');
  const before = await page
    .getByRole('status', { name: 'Preview estimate' })
    .textContent();
  await page.getByRole('button', { name: 'Raise age filter to 50' }).click();
  await expect(
    page.getByRole('status', { name: 'Preview estimate' }),
  ).not.toHaveText(before ?? '');
  await page.getByRole('button', { name: 'Apply preview' }).click();
  await expect(
    page.getByRole('status', { name: 'Journal entries' }),
  ).toHaveText('1');
  await expect(
    page.getByRole('columnheader', { name: /Name/ }).first(),
  ).toHaveAttribute('aria-sort', 'ascending');
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(
    page.getByRole('columnheader', { name: /Name/ }).first(),
  ).not.toHaveAttribute('aria-sort', 'ascending');
});
