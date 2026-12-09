import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('empty value, write, clear and bad index', async ({ page }) => {
  await page.goto('/components/grid/GRID-A03-F33/');
  const t = page.getByRole('grid', { name: 'Sparse cells' });
  const info = page.getByLabel('Stored cell count');
  await expect(info).toHaveText('Stored cells: 0 of 16');
  await expect(t.getByRole('gridcell').first()).toHaveText('-');
  await page.getByRole('button', { name: 'Write cell' }).click();
  await expect(t.getByRole('gridcell', { name: 'Standup' })).toHaveCount(1);
  await expect(info).toHaveText('Stored cells: 1 of 16');
  await page.getByRole('button', { name: 'Clear cell' }).click();
  await expect(info).toHaveText('Stored cells: 0 of 16');
  await page.getByLabel('Row', { exact: true }).fill('9');
  await page.getByRole('button', { name: 'Write cell' }).click();
  await expect(page.getByRole('alert', { name: 'Write error' })).toContainText(
    'outside',
  );
});

test('has no axe violations', async ({ page, browserName }) => {
  test.skip(browserName === 'firefox', 'axe is covered in other browsers');
  await page.goto('/components/grid/GRID-A03-F33/');
  const results = await new AxeBuilder({ page }).include('#preview').analyze();
  expect(results.violations).toEqual([]);
});
