import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('updates flash, user edits do not, manual flash works', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A03-F23/');
  const status = page.getByRole('status', { name: 'Flash status' });
  const cell = page.locator('[data-cell="m1.value"]');
  await page.getByRole('button', { name: 'Update a value' }).click();
  await expect(cell).toHaveAttribute('data-war-flash', 'neutral');
  await expect(status).toHaveText('Flashed 1 cells');
  await expect(
    page.getByRole('status', { name: 'Flash announcement' }),
  ).toHaveText('value changed to 201');
  await page.getByRole('button', { name: 'Edit a value (user edit)' }).click();
  await expect(page.locator('[data-cell="m2.value"]')).not.toHaveAttribute(
    'data-war-flash',
    /.*/,
  );
  await page.getByRole('button', { name: 'Flash rows 2 to 4' }).click();
  await expect(page.locator('[data-cell="m3.value"]')).toHaveAttribute(
    'data-war-flash',
    'neutral',
  );
});

test('reduced motion shows a static marker', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/components/grid/GRID-A03-F23/');
  await page.getByRole('button', { name: 'Update a value' }).click();
  await expect(page.locator('[data-cell="m1.value"]')).toHaveAttribute(
    'data-war-flash-static',
    '',
  );
});

test('has no axe violations', async ({ page, browserName }) => {
  test.skip(browserName === 'firefox', 'axe is covered in other browsers');
  await page.goto('/components/grid/GRID-A03-F23/');
  const results = await new AxeBuilder({ page }).include('#preview').analyze();
  expect(results.violations).toEqual([]);
});
