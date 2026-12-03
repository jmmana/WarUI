import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('sorts by several keys with explicit null placement', async ({ page }) => {
  await page.goto('/components/grid/GRID-A05-F02/');
  const table = page.getByRole('table', { name: 'Orders' });
  const rows = table.getByRole('row');
  const header = (name: RegExp) => table.getByRole('columnheader', { name });
  await expect(rows).toHaveCount(11);

  await page.getByRole('button', { name: 'Sort by amount' }).click();
  await expect(header(/amount/)).toHaveAttribute('aria-sort', 'ascending');
  await expect(rows.nth(1)).toContainText('Indigo');
  await expect(rows.last()).toContainText('Helix');
  await page.getByRole('button', { name: 'Sort by amount' }).click();
  await expect(header(/amount/)).toHaveAttribute('aria-sort', 'descending');
  await expect(rows.nth(1)).toContainText('Delta');
  await expect(rows.last()).toContainText('Helix');

  await page.getByLabel('Default nulls order').selectOption('first');
  await expect(rows.nth(1)).toContainText('Birch');
  await expect(page.getByRole('region', { name: 'Sort AST' })).toContainText(
    '"nulls":"first"',
  );

  await page
    .getByRole('button', { name: 'Sort by status' })
    .click({ modifiers: ['Shift'] });
  await expect(
    page.getByRole('button', { name: 'Sort by status' }),
  ).toContainText('2');
  await expect(
    page.getByRole('button', { name: 'Sort by amount' }),
  ).toContainText('1');
  await expect(header(/status/)).toHaveAttribute('aria-sort', 'none');
  await expect(header(/amount/)).toHaveAttribute('aria-sort', 'descending');

  await page.getByLabel('Maximum sort keys').fill('2');
  await page.getByLabel('Maximum sort keys').press('Tab');
  await page
    .getByRole('button', { name: 'Sort by customer' })
    .click({ modifiers: ['Shift'] });
  await expect(page.getByRole('status', { name: 'Sort notice' })).toContainText(
    'Dropped',
  );
  await expect(header(/status/)).toHaveAttribute('aria-sort', 'ascending');
  await expect(header(/amount/)).toHaveAttribute('aria-sort', 'none');
});
