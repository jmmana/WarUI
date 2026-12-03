import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('compares numerically and reveals a To input for inRange', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A10-F03/');
  const status = page.getByRole('status', { name: 'Filter result' });
  await expect(status).toHaveText('11 of 12 rows');
  const operator = page.getByRole('combobox', { name: 'Amount operator' });
  await expect(
    page.getByRole('textbox', { name: 'Amount filter to' }),
  ).toHaveCount(0);
  await operator.selectOption('inRange');
  await page.getByRole('textbox', { name: 'Amount filter from' }).fill('10000');
  await page.getByRole('textbox', { name: 'Amount filter to' }).fill('50000');
  await expect(status).toHaveText('4 of 12 rows');
  await page
    .getByRole('combobox', { name: 'In range inclusive' })
    .selectOption('neither');
  await expect(status).toHaveText('2 of 12 rows');
  await page
    .getByRole('combobox', { name: 'In range inclusive' })
    .selectOption('from');
  await expect(status).toHaveText('3 of 12 rows');
});

test('parses de-DE input and marks invalid input', async ({ page }) => {
  await page.goto('/components/grid/GRID-A10-F03/');
  const status = page.getByRole('status', { name: 'Filter result' });
  await page.getByRole('combobox', { name: 'Locale' }).selectOption('de-DE');
  const operator = page.getByRole('combobox', { name: 'Amount operator' });
  await operator.selectOption('equals');
  const from = page.getByRole('textbox', {
    name: 'Amount filter',
    exact: true,
  });
  await from.fill('10.000,5');
  await expect(status).toHaveText('1 of 12 rows');
  await expect(page.getByLabel('Filter model')).toContainText('10000.5');
  await from.fill('abc');
  await expect(from).toHaveAttribute('aria-invalid', 'true');
  await expect(from).toHaveAttribute('aria-describedby', 'a10f03-error');
  await expect(
    page.getByRole('alert').filter({ hasText: 'valid number' }),
  ).toBeVisible();
  await expect(status).toHaveText('1 of 12 rows');
  await expect(from).toHaveAttribute('inputmode', 'decimal');
  await operator.selectOption('inRange');
  const rangeFrom = page.getByRole('textbox', { name: 'Amount filter from' });
  await rangeFrom.fill('50.000');
  await page.getByRole('textbox', { name: 'Amount filter to' }).fill('10.000');
  await expect(
    page.getByRole('textbox', { name: 'Amount filter to' }),
  ).toHaveAttribute('aria-invalid', 'true');
});
