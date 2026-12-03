import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('shows an accessible tooltip for an invalid cell and dismisses it with Escape', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A15-F03/');
  const bad = page.getByLabel('Price for Product 2');
  const good = page.getByLabel('Price for Product 1');
  await expect(bad).toHaveAttribute('aria-invalid', 'true');
  await expect(good).toHaveAttribute('aria-invalid', 'false');
  await expect(good).not.toHaveAttribute('aria-describedby', /.+/);
  await expect(page.getByRole('tooltip')).toHaveCount(0);
  await bad.focus();
  const tip = page.getByRole('tooltip');
  await expect(tip).toHaveText('Price must be greater than 0');
  await expect(bad).toHaveAttribute('aria-describedby', /.+/);
  await bad.press('Escape');
  await expect(tip).toHaveCount(0);
  await expect(bad).toBeFocused();
});

test('supports showErrorOn always and a custom template', async ({ page }) => {
  await page.goto('/components/grid/GRID-A15-F03/');
  await page.getByLabel('showErrorOn').selectOption('always');
  await expect(page.getByRole('tooltip')).toHaveCount(3);
  await page.getByLabel('Custom error template').check();
  await expect(page.getByRole('tooltip').first()).toContainText(
    'Fix this price',
  );
  await page.getByLabel('Indicator style').selectOption('icon');
  await expect(page.getByLabel('Price for Product 4')).toHaveAttribute(
    'aria-invalid',
    'true',
  );
});
