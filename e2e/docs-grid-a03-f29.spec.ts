import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('enhance imports text, sorts and restores', async ({ page }) => {
  await page.goto('/components/grid/GRID-A03-F29/');
  const status = page.getByRole('status', { name: 'Enhancement status' });
  await page.getByRole('button', { name: 'Enhance table' }).click();
  await expect(status).toHaveText('Enhanced: 3 rows');
  const t = page.getByRole('grid', { name: 'Price list' });
  await expect(t.getByRole('row')).toHaveCount(4);
  await expect(t.getByRole('gridcell').first()).toHaveText('Pen ()');
  await expect(t.locator('img, b')).toHaveCount(0);
  await page.getByRole('button', { name: 'Sort by price' }).click();
  await expect(t.getByRole('gridcell').first()).toHaveText('Ink');
  await page.getByRole('button', { name: 'Restore static table' }).click();
  await expect(status).toHaveText('Static table restored');
  await expect(
    page.getByRole('table', { name: 'Price list' }).getByRole('row'),
  ).toHaveCount(4);
  await expect(
    page.getByRole('table', { name: 'Price list' }).locator('b'),
  ).toHaveCount(1);
});

test('has no axe violations', async ({ page, browserName }) => {
  test.skip(browserName === 'firefox', 'axe is covered in other browsers');
  await page.goto('/components/grid/GRID-A03-F29/');
  const results = await new AxeBuilder({ page }).include('#preview').analyze();
  expect(results.violations).toEqual([]);
});
