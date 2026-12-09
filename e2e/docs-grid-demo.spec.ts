import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

// The shared WarGrid demo helper (apps/docs/src/examples/grid/_demo) on a converted example page.
test.describe('WarGrid example surface', () => {
  test('shows a real grid that sorts, selects and edits', async ({ page }) => {
    await page.goto('/components/grid/GRID-A01-F03/');
    const grid = page.getByRole('grid', { name: 'People' });
    await expect(grid).toHaveAttribute('aria-rowcount', '501');
    await expect(page.getByText('Data Length:')).toBeVisible();

    const age = grid.getByRole('columnheader', { name: 'Age' });
    await age.click();
    await expect(age).toHaveAttribute('aria-sort', 'ascending');
    await age.press('Enter');
    await expect(age).toHaveAttribute('aria-sort', 'descending');

    const first = grid.getByRole('row').nth(1);
    await first.getByRole('gridcell').nth(1).click();
    await expect(first).toHaveAttribute('aria-selected', 'true');

    await page.keyboard.press('F2');
    const editor = grid.getByRole('textbox');
    await expect(editor).toBeFocused();
    await editor.fill('Grace Hopper');
    await editor.press('Enter');
    await expect(
      page.getByRole('status', { name: 'Last Cell Edited' }),
    ).toContainText('Grace Hopper');
    await expect(grid.getByRole('row').nth(1)).toContainText('Grace Hopper');
    // Enter moved the single tab stop one row down.
    await expect(grid.locator('[tabindex="0"]')).toHaveCount(1);
    await page.keyboard.press('ArrowRight');
    await expect(grid.locator('[tabindex="0"]')).toHaveAttribute(
      'aria-colindex',
      '3',
    );
  });

  test('follows the dark theme and keeps axe clean', async ({
    page,
    browserName,
  }) => {
    await page.goto('/components/grid/GRID-A01-F03/');
    // Layout v2: the theme is a Light/Dark/System radio group in the header.
    await page.getByRole('radio', { name: 'Dark' }).click();
    const grid = page.getByRole('grid', { name: 'People' });
    const background = await grid.evaluate(
      (element) => getComputedStyle(element).backgroundColor,
    );
    // WarUI dark surface token (#111827).
    expect(background).toBe('rgb(17, 24, 39)');
    const button = page.getByRole('button', { name: 'Sort by age' });
    const color = await button.evaluate(
      (element) => getComputedStyle(element).color,
    );
    expect(color).not.toBe('rgb(0, 0, 0)');
    // Firefox on Linux crashes in the axe scan (#1829); Chromium and WebKit still run it.
    if (browserName === 'firefox') return;
    const results = await new AxeBuilder({ page }).include('.stage').analyze();
    expect(results.violations).toEqual([]);
  });

  test('renders right to left in compact density', async ({ page }) => {
    await page.goto('/components/grid/GRID-A01-F03/');
    // Layout v2: density and direction live in the Display menu.
    await page.getByText('Display', { exact: true }).click();
    await page.getByLabel('Density').selectOption('compact');
    await page.getByLabel('Direction').selectOption('rtl');
    const grid = page.getByRole('grid', { name: 'People' });
    const row = grid.getByRole('row').nth(1);
    await expect(row).toHaveCSS('height', '28px');
    const [idBox, nameBox] = await Promise.all([
      row.getByRole('gridcell').nth(0).boundingBox(),
      row.getByRole('gridcell').nth(1).boundingBox(),
    ]);
    expect(idBox && nameBox && idBox.x > nameBox.x).toBe(true);
  });
});
