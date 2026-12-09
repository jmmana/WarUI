import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('JSON Schema validation of commands', async ({ page }) => {
  await page.goto('/components/grid/GRID-A27-F03/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByRole('button', { name: 'Validate unknown column' }).click();
  await expect(
    page.getByRole('status', { name: 'Validation status' }),
  ).toHaveText('1 errors');
  await expect(page.getByText('/columns/0/columnId')).toBeVisible();
  await page.getByRole('button', { name: 'Validate extra property' }).click();
  await expect(page.getByText('additionalProperties')).toBeVisible();
  await page.getByRole('button', { name: 'Validate a good command' }).click();
  await expect(
    page.getByRole('status', { name: 'Validation status' }),
  ).toHaveText('valid');
});
