import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('labels, AA12 lookup and out-of-bounds', async ({ page }) => {
  await page.goto('/components/grid/GRID-A03-F31/');
  const out = page.getByRole('status', { name: 'Address result' });
  await expect(page.getByLabel('Column labels')).toContainText('Y, Z, AA, AB');
  await expect(page.getByLabel('Column labels')).toContainText(
    'first row label: 1',
  );
  await expect(out).toHaveText('AA12 = AA12');
  await page
    .getByRole('button', { name: 'Shrink sheet to 10 columns' })
    .click();
  await expect(out).toContainText('Error: AA12 is outside');
  await page.getByRole('button', { name: 'Grow sheet to 30 columns' }).click();
  await page.getByRole('button', { name: 'Move to AA12' }).click();
  await expect(out).toHaveText('AA12 = AA12');
});

test('has no axe violations', async ({ page, browserName }) => {
  test.skip(browserName === 'firefox', 'axe is covered in other browsers');
  await page.goto('/components/grid/GRID-A03-F31/');
  const results = await new AxeBuilder({ page }).include('#preview').analyze();
  expect(results.violations).toEqual([]);
});
