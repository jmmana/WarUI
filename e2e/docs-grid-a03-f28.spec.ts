import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('both layouts show the same cells, edits and shape errors', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A03-F28/');
  const cells = page.getByRole('table', { name: 'Matrix cells' });
  const status = page.getByRole('status', { name: 'Matrix status' });
  await expect(cells).toContainText('2.4');
  const before = await cells.innerText();
  await page.getByRole('button', { name: 'Use column arrays' }).click();
  await expect(status).toHaveText('Showing column arrays');
  expect(await cells.innerText()).toBe(before);
  await page.getByRole('button', { name: 'Edit cell row 2, column y' }).click();
  await expect(cells).toContainText('99');
  await expect(page.getByLabel('Backing array')).toContainText('[2.5,99]');
  await page.getByRole('button', { name: 'Check a ragged shape' }).click();
  await expect(status).toContainText('Invalid: row 1 has 1 values');
});

test('has no axe violations', async ({ page, browserName }) => {
  test.skip(browserName === 'firefox', 'axe is covered in other browsers');
  await page.goto('/components/grid/GRID-A03-F28/');
  const results = await new AxeBuilder({ page }).include('#preview').analyze();
  expect(results.violations).toEqual([]);
});
