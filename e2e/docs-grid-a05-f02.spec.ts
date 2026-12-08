import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('sorts by several keys with explicit null placement', async ({ page }) => {
  await page.goto('/components/grid/GRID-A05-F02/');
  const grid = page.getByRole('grid', { name: 'Orders' });
  const rows = grid.getByRole('row');
  const header = (name: RegExp) => grid.getByRole('columnheader', { name });
  await expect(rows).toHaveCount(11);

  await header(/amount/).click();
  await expect(header(/amount/)).toHaveAttribute('aria-sort', 'ascending');
  await expect(rows.nth(1)).toContainText('Indigo');
  await expect(rows.last()).toContainText('Helix');
  await header(/amount/).click();
  await expect(header(/amount/)).toHaveAttribute('aria-sort', 'descending');
  await expect(rows.nth(1)).toContainText('Delta');
  await expect(rows.last()).toContainText('Helix');

  await page.getByLabel('Default nulls order').selectOption('first');
  await expect(rows.nth(1)).toContainText('Birch');
  await expect(page.locator('pre[aria-label="Sort AST"]')).toContainText(
    '"nulls":"first"',
  );

  await header(/status/).click({ modifiers: ['Shift'] });
  await expect(header(/status/)).toContainText('2');
  await expect(header(/amount/)).toContainText('1');

  await page.getByLabel('Maximum sort keys').fill('2');
  await page.getByLabel('Maximum sort keys').press('Tab');
  await header(/customer/).click({ modifiers: ['Shift'] });
  await expect(page.getByRole('status', { name: 'Sort notice' })).toContainText(
    'Dropped',
  );
});
