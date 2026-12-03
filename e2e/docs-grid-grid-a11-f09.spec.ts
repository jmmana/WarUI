import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('keeps one tab stop and restores the last focused cell', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A11-F09/');
  const grid = page.getByRole('grid', { name: 'Focus demo grid' });
  await expect(grid.locator('[tabindex="0"]')).toHaveCount(1);
  await page.getByLabel('Text before grid').focus();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('gridcell', { name: 'r1c1' })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('gridcell', { name: 'r2c2' })).toBeFocused();
  await expect(page.getByRole('status', { name: 'Focused cell' })).toHaveText(
    'Focused cell: row 2, column 2',
  );
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Text after grid')).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('gridcell', { name: 'r2c2' })).toBeFocused();
  await expect(grid.locator('[tabindex="0"]')).toHaveCount(1);
});

test('moves focus on click and supports active-descendant', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A11-F09/');
  await page.getByRole('gridcell', { name: 'r3c4' }).click();
  await expect(page.getByRole('gridcell', { name: 'r3c4' })).toBeFocused();
  await expect(page.getByRole('status', { name: 'Focused cell' })).toHaveText(
    'Focused cell: row 3, column 4',
  );
  await page
    .getByRole('combobox', { name: 'Focus model' })
    .selectOption('active-descendant');
  const grid = page.getByRole('grid', { name: 'Focus demo grid' });
  await page.getByLabel('Text before grid').focus();
  await page.keyboard.press('Tab');
  await expect(grid).toBeFocused();
  await expect(grid).toHaveAttribute('aria-activedescendant', /.+/);
});
