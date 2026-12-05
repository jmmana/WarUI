import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('rises, falls and non-numeric values flash distinctly with arrows', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A03-F24/');
  const p1 = page.locator('[data-cell="p1"]');
  const p2 = page.locator('[data-cell="p2"]');
  await page.getByRole('button', { name: 'Raise item 1' }).click();
  await expect(p1).toHaveAttribute('data-war-flash', 'up');
  await expect(p1.locator('.war-flash-hidden')).toHaveText('increased');
  await page.getByRole('button', { name: 'Lower item 2' }).click();
  await expect(p2).toHaveAttribute('data-war-flash', 'down');
  await expect(p2.locator('.war-flash-hidden')).toHaveText('decreased');
  await page.getByRole('button', { name: 'Change item 3 (text)' }).click();
  await expect(page.locator('[data-cell="p3"]')).toHaveAttribute(
    'data-war-flash',
    'neutral',
  );
});

test('custom class rules replace the default style', async ({ page }) => {
  await page.goto('/components/grid/GRID-A03-F24/');
  await page.getByLabel('Custom class rule').check();
  await page.getByRole('button', { name: 'Raise item 1' }).click();
  await expect(page.locator('[data-cell="p1"]')).toHaveAttribute(
    'data-war-flash',
    'custom',
  );
});

test('has no axe violations', async ({ page, browserName }) => {
  test.skip(browserName === 'firefox', 'axe is covered in other browsers');
  await page.goto('/components/grid/GRID-A03-F24/');
  await page.getByRole('button', { name: 'Raise item 1' }).click();
  const results = await new AxeBuilder({ page }).include('#preview').analyze();
  expect(results.violations).toEqual([]);
});
