import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Command journal and undo', async ({ page }) => {
  await page.goto('/components/grid/GRID-A27-F10/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByRole('button', { name: 'Sort by age' }).click();
  await expect(
    page.getByRole('columnheader', { name: /Age/ }).first(),
  ).toHaveAttribute('aria-sort', 'descending');
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(
    page.getByRole('columnheader', { name: /Age/ }).first(),
  ).not.toHaveAttribute('aria-sort', 'descending');
  await page.getByRole('button', { name: 'Redo' }).click();
  await expect(
    page.getByRole('columnheader', { name: /Age/ }).first(),
  ).toHaveAttribute('aria-sort', 'descending');
  await page.getByRole('button', { name: 'Widen name column' }).click();
  await page.getByRole('button', { name: 'Rename person 1' }).click();
  await page.getByRole('button', { name: 'Sort by age' }).click();
  await expect(
    page.getByRole('status', { name: 'Journal' }).getByText('x'),
  ).toHaveCount(0);
  await expect(page.getByRole('status', { name: 'Journal' })).toContainText(
    'updateCells',
  );
});
