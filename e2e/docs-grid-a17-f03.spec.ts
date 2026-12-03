import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('indents by depth, toggles rows and mirrors RTL', async ({ page }) => {
  await page.goto('/components/grid/GRID-A17-F03/');
  const grid = page.getByRole('treegrid', { name: 'Categories' });
  const laptops = grid.getByRole('row', { name: /Laptops/ }).first();
  await expect(laptops.locator('[data-tree-indent]').first()).toHaveAttribute(
    'data-tree-indent',
    '40',
  );
  const indent = page.getByLabel('Tree indent');
  await indent.fill('30');
  await indent.press('Tab');
  await expect(
    grid
      .getByRole('row', { name: /Laptops/ })
      .first()
      .locator('[data-tree-indent]')
      .first(),
  ).toHaveAttribute('data-tree-indent', '60');
  await expect(grid.locator('[data-tree-line]')).toHaveCount(0);
  await page.getByLabel('Show tree lines').check();
  await expect(grid.locator('[data-tree-line]').first()).toBeAttached();
  const home = grid.getByRole('row', { name: /Home/ });
  await expect(home).toHaveAttribute('aria-expanded', 'true');
  await home.click();
  await expect(grid.getByRole('row', { name: /Home/ })).toHaveAttribute(
    'aria-expanded',
    'false',
  );
  await expect(grid.getByRole('row', { name: /Kitchen/ })).toHaveCount(0);
  await page.getByLabel('Mirror tree for right-to-left').check();
  await expect(
    page.getByRole('treegrid', { name: 'Categories' }),
  ).toHaveAttribute('dir', 'rtl');
});
