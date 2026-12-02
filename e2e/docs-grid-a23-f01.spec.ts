import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('exposes the ARIA role structure and row headers', async ({ page }) => {
  await page.goto('/components/grid/GRID-A23-F01/');
  const grid = page.getByRole('grid', { name: 'Inventory' });
  await expect(grid.getByRole('columnheader')).toHaveCount(6);
  await expect(grid.getByRole('rowheader')).toHaveCount(20);
  await expect(grid.getByRole('rowheader').first()).toHaveText('Product 1');
  await expect(
    page.getByRole('region', { name: 'Accessibility tree' }),
  ).toContainText('columnheader');
  await page
    .getByLabel('Row header field')
    .selectOption({ label: 'None' });
  await expect(grid.getByRole('rowheader')).toHaveCount(0);
  await page.getByRole('checkbox', { name: 'Show header row' }).uncheck();
  await expect(grid.getByRole('columnheader')).toHaveCount(6);
});
