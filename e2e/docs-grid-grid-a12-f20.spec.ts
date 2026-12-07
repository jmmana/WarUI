import { expect, test, type Page } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

const cell = (page: Page, row: number, col: number) =>
  page
    .getByRole('grid', { name: 'Forecast' })
    .locator(
      `[role=row][aria-rowindex="${row + 2}"] [role=gridcell][aria-colindex="${col}"]`,
    );

const result = (page: Page) =>
  page.getByRole('status', { name: 'Clear result' });

test('Delete clears editable cells in a range', async ({ page }) => {
  await page.goto('/components/grid/GRID-A12-F20/');
  await cell(page, 0, 3).dragTo(cell(page, 1, 4));
  await page.keyboard.press('Delete');
  await expect(result(page)).toContainText('Cleared 4 cells.');
  await expect(cell(page, 0, 3)).not.toHaveText('111');
});

test('read-only cells are untouched and reported', async ({ page }) => {
  await page.goto('/components/grid/GRID-A12-F20/');
  await cell(page, 0, 1).dragTo(cell(page, 0, 3));
  await page.keyboard.press('Delete');
  await expect(result(page)).toContainText('Cleared 1 cell.');
  await expect(result(page)).toContainText('Skipped 2 cells (2 read-only)');
  await expect(cell(page, 0, 1)).toHaveText('North');
});

test('required cells are skipped or block the clear', async ({ page }) => {
  await page.goto('/components/grid/GRID-A12-F20/');
  await cell(page, 0, 6).dragTo(cell(page, 0, 7));
  await page.keyboard.press('Delete');
  await expect(result(page)).toContainText('Skipped 1 cell (1 required)');
  await page.getByLabel('Validation').selectOption('block-all');
  await cell(page, 0, 6).dragTo(cell(page, 0, 7));
  await page.keyboard.press('Delete');
  await expect(result(page)).toContainText('Nothing cleared');
});

test('a large clear asks for confirmation in an alertdialog', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A12-F20/');
  await cell(page, 0, 3).dragTo(cell(page, 1, 5));
  await page.keyboard.press('Delete');
  const dialog = page.getByRole('alertdialog');
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(result(page)).toContainText('cancelled');
  await page.keyboard.press('Delete');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Clear cells' }).click();
  await expect(result(page)).toContainText('Cleared 6 cells.');
});
