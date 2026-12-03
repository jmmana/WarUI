import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('marks an invalid quantity, keeps it and clears it after correction', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A15-F01/');
  const input = page.getByLabel('Quantity for Product 1', { exact: true });
  const status = page.getByRole('status', { name: 'Validation status' });
  await expect(input).toHaveAttribute('aria-invalid', 'false');
  await input.fill('-3');
  await input.press('Tab');
  await expect(input).toHaveAttribute('aria-invalid', 'true');
  await expect(input).toHaveValue('-3');
  await expect(status).toContainText('min');
  await input.fill('5');
  await input.press('Tab');
  await expect(input).toHaveAttribute('aria-invalid', 'false');
  await expect(status).toContainText('0 invalid cells');
});

test('re-validates on a new minimum and clears errors when disabled', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A15-F01/');
  const status = page.getByRole('status', { name: 'Validation status' });
  await page.getByLabel('Minimum value').fill('5');
  await page.getByLabel('Minimum value').press('Tab');
  await expect(status).toContainText('4 invalid cells');
  await page.getByRole('checkbox', { name: 'Enable validator' }).uncheck();
  await expect(status).toContainText('0 invalid cells');
});
