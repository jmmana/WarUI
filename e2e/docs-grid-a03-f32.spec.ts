import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('duplicates select independently and survive reorder', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A03-F32/');
  const list = page.getByRole('grid', { name: 'Region entries' });
  const rows = list.locator('[role=rowgroup] [role=row]');
  await rows.nth(2).click();
  await expect(rows.nth(0)).toHaveAttribute('aria-selected', 'false');
  await expect(rows.nth(2)).toHaveAttribute('aria-selected', 'true');
  await expect(rows.nth(2)).toContainText('North, item 3 of 3');
  await page.getByRole('button', { name: 'Reverse order' }).click();
  await expect(rows.nth(0)).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('button', { name: 'Check a number entry' }).click();
  await expect(page.getByRole('status', { name: 'List status' })).toContainText(
    'Binding error at entry 1',
  );
});

test('has no axe violations', async ({ page, browserName }) => {
  test.skip(browserName === 'firefox', 'axe is covered in other browsers');
  await page.goto('/components/grid/GRID-A03-F32/');
  const results = await new AxeBuilder({ page }).include('#preview').analyze();
  expect(results.violations).toEqual([]);
});
