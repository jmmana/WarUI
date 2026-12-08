import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('renders enum badges, sorts by option order and shows unknown codes', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A07-F08/');
  const grid = page.getByRole('grid', { name: 'Issues' });
  const cells = page.getByRole('list', { name: 'Status cells' });
  await expect(
    grid.getByRole('gridcell', { name: 'In progress', exact: true }),
  ).toBeVisible();
  await expect(cells.locator('.war-enum-badge')).toHaveCount(5);

  const display = page
    .getByRole('group', { name: 'Example actions' })
    .getByRole('combobox')
    .first();
  await display.selectOption('text');
  await expect(cells.locator('.war-enum-badge')).toHaveCount(0);
  await expect(cells).toContainText('In review');
  await display.selectOption('badge');

  await page.getByLabel('Sort by option order').check();
  await grid.getByRole('columnheader', { name: /Status/ }).click();
  await expect(grid.getByRole('row').nth(2)).toContainText('To do');

  await page.getByLabel('Inject unknown code row').check();
  await expect(cells.getByRole('listitem')).toHaveCount(6);
  await expect(cells.locator('[data-unknown="true"]')).toContainText(
    'ARCHIVED',
  );
  await expect(
    grid.getByRole('gridcell', { name: 'ARCHIVED', exact: true }),
  ).toBeVisible();
});
