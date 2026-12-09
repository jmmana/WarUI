import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

const valueCell = (page: Page, row: number) =>
  page
    .getByRole('grid', { name: 'Live metrics' })
    .locator(`[role=row][data-row="${row}"] [role=gridcell]`)
    .nth(1);

test('updates flash, user edits do not, manual flash works', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A03-F23/');
  const status = page.getByRole('status', { name: 'Flash status' });
  const cell = valueCell(page, 0);
  await page.getByRole('button', { name: 'Update a value' }).click();
  await expect(cell).toHaveAttribute('data-war-flash', 'neutral');
  await expect(status).toHaveText('Flashed 1 cells');
  await expect(
    page.getByRole('status', { name: 'Flash announcement' }),
  ).toHaveText('value changed to 201');
  await page.getByRole('button', { name: 'Edit a value (user edit)' }).click();
  await expect(valueCell(page, 1)).not.toHaveAttribute('data-war-flash', /.*/);
  await page.getByRole('button', { name: 'Flash rows 2 to 4' }).click();
  await expect(valueCell(page, 2)).toHaveAttribute('data-war-flash', 'neutral');
});

test('reduced motion shows a static marker', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/components/grid/GRID-A03-F23/');
  await page.getByRole('button', { name: 'Update a value' }).click();
  await expect(valueCell(page, 0)).toHaveAttribute('data-war-flash-static', '');
});

test('has no axe violations', async ({ page, browserName }) => {
  test.skip(browserName === 'firefox', 'axe is covered in other browsers');
  await page.goto('/components/grid/GRID-A03-F23/');
  const results = await new AxeBuilder({ page }).include('#preview').analyze();
  expect(results.violations).toEqual([]);
});
