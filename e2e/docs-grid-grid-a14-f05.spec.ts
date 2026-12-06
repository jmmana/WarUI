import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('steps with arrows and Shift, then commits a number', async ({ page }) => {
  await page.goto('/components/grid/GRID-A14-F05/');
  const quantity = page.getByRole('spinbutton', {
    name: 'Quantity',
    exact: true,
  });
  await expect(quantity).toHaveAttribute('aria-valuemin', '0');
  await quantity.fill('10');
  await quantity.press('ArrowUp');
  await expect(quantity).toHaveValue('11');
  await quantity.press('Shift+ArrowUp');
  await expect(quantity).toHaveValue('21');
  await quantity.press('Enter');
  await expect(page.getByRole('status', { name: 'Commit result' })).toHaveText(
    'Line 1 Quantity set to 21',
  );
});

test('rejects out-of-range input and parses the German locale', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A14-F05/');
  const quantity = page.getByRole('spinbutton', {
    name: 'Quantity',
    exact: true,
  });
  await quantity.fill('-5');
  await quantity.press('Enter');
  await expect(page.getByRole('alert', { name: 'Editor error' })).toContainText(
    'at least 0',
  );
  await page.getByLabel('Locale').selectOption('de-DE');
  const discount = page.getByRole('spinbutton', {
    name: 'Discount',
    exact: true,
  });
  await discount.fill('12,5');
  await discount.press('Enter');
  await expect(page.getByRole('status', { name: 'Commit result' })).toHaveText(
    'Line 1 Discount set to 12.5',
  );
});
