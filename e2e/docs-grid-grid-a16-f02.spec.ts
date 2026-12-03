import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('reorders nested groups and reveals leaves with keyboard arrows', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A16-F02/');
  const grid = page.getByRole('treegrid', { name: 'Nested order groups' });
  await expect(grid.getByRole('row', { name: 'North (3)' })).toHaveAttribute(
    'aria-level',
    '1',
  );
  const canada = grid.getByRole('button', { name: 'Canada (2)' });
  await canada.press('ArrowRight');
  await expect(
    grid.getByRole('row', { name: 'Order 1 · Ink' }),
  ).toHaveAttribute('aria-level', '3');
  await canada.press('ArrowLeft');
  await expect(grid.getByRole('row', { name: 'Order 1 · Ink' })).toHaveCount(0);
  await page.getByLabel('Grouping order').selectOption('country,region');
  await expect(grid.getByRole('row', { name: 'Canada (2)' })).toHaveAttribute(
    'aria-level',
    '1',
  );
  await expect(grid.getByRole('row', { name: 'North (2)' })).toHaveAttribute(
    'aria-level',
    '2',
  );
  await page.getByLabel('Indent per level').fill('24');
  await expect(grid.getByRole('gridcell', { name: 'North (2)' })).toHaveCSS(
    'padding-inline-start',
    '24px',
  );
});
