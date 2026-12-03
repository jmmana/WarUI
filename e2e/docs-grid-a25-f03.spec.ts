import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('shows non-color state cues in the high-contrast theme', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A25-F03/');
  const grid = page.getByRole('grid', { name: 'Orders' });
  await expect(grid).not.toHaveAttribute('data-war-theme', 'high-contrast');
  await page.getByLabel('Grid contrast theme').selectOption('high-contrast');
  await expect(grid).toHaveAttribute('data-war-theme', 'high-contrast');
  const selected = grid.getByRole('row', { selected: true });
  await expect(selected).toHaveCount(1);
  await expect(selected).toContainText('✓');
  await expect(grid.getByRole('img', { name: 'Error' })).toBeVisible();
  await page.getByRole('button', { name: 'Sort by Name' }).click();
  await expect(grid.getByRole('columnheader').first()).toHaveAttribute(
    'aria-sort',
    'ascending',
  );
});

test('applies the forced-colors emulation', async ({ page }) => {
  await page.goto('/components/grid/GRID-A25-F03/');
  const grid = page.getByRole('grid', { name: 'Orders' });
  await page.getByLabel('Simulate forced colors').check();
  await expect(grid).toHaveAttribute('data-forced-colors', 'true');
  await expect(grid.getByRole('img', { name: 'Error' })).toBeVisible();
});
