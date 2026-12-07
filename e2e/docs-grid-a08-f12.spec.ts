import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('toggles columns, restores position and batches events', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A08-F12/');
  const grid = page.getByRole('grid', { name: 'Products' });
  await expect(grid).toHaveAttribute('aria-colcount', '9');
  await expect(
    grid.getByRole('columnheader', { name: 'Internal Cost' }),
  ).toHaveCount(0);
  await page.getByLabel('Internal Cost').check();
  await expect(grid).toHaveAttribute('aria-colcount', '10');
  const header = grid.getByRole('columnheader', { name: 'Internal Cost' });
  await expect(header).toHaveAttribute('aria-colindex', '7');
  expect((await header.boundingBox())!.width).toBeCloseTo(120, 0);
  await page.getByLabel('Role').selectOption('viewer');
  await expect(grid).toHaveAttribute('aria-colcount', '8');
  const log = page.getByRole('log', { name: 'Event log' });
  await expect(log).toContainText('internal-cost,margin visible=false');
  await page.getByRole('button', { name: 'Show all' }).click();
  await expect(grid).toHaveAttribute('aria-colcount', '10');
  await expect(log.locator('li').last()).toContainText(
    'internal-cost,margin visible=true',
  );
});

test('moves focus to the nearest visible header when the focused column is hidden', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A08-F12/');
  const grid = page.getByRole('grid', { name: 'Products' });
  await grid.getByRole('columnheader', { name: 'Stock' }).focus();
  await page.keyboard.press('Delete');
  await expect(grid.getByRole('columnheader', { name: 'Stock' })).toHaveCount(
    0,
  );
});

test('shows an empty state after hiding every column', async ({ page }) => {
  await page.goto('/components/grid/GRID-A08-F12/');
  for (const name of [
    'SKU',
    'Product',
    'Category',
    'Supplier',
    'Stock',
    'Price',
    'Margin',
    'Updated',
    'Owner',
  ])
    await page.getByRole('checkbox', { name, exact: true }).uncheck();
  await expect(page.getByRole('status', { name: 'Column state' })).toHaveText(
    'All columns are hidden.',
  );
  await expect(page.getByRole('grid', { name: 'Products' })).toHaveAttribute(
    'aria-colcount',
    '0',
  );
});
