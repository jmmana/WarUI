import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('edits a cell with double-click, Enter and Escape', async ({ page }) => {
  await page.goto('/components/grid/GRID-A14-F01/');
  const grid = page.getByRole('grid', { name: 'Products' });
  await grid
    .getByRole('gridcell', { name: 'Product 1', exact: true })
    .dblclick();
  await expect(page.getByRole('status', { name: 'Edit status' })).toHaveText(
    'Editing Name',
  );
  const editor = grid.getByRole('textbox', { name: 'Name, row 1' });
  await expect(editor).toBeFocused();
  await editor.fill('Widget');
  await editor.press('Enter');
  await expect(
    grid.getByRole('gridcell', { name: 'Widget', exact: true }),
  ).toBeVisible();
  await expect(page.getByRole('log', { name: 'Event log' })).toContainText(
    'onCellValueChanged',
  );
  await grid
    .getByRole('gridcell', { name: 'Product 2', exact: true })
    .dblclick();
  const second = grid.getByRole('textbox', { name: 'Name, row 2' });
  await second.fill('zzz');
  await second.press('Escape');
  await expect(
    grid.getByRole('gridcell', { name: 'Product 2', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('log', { name: 'Event log' }).getByRole('listitem'),
  ).toHaveCount(1);
});

test('never opens an editor on a non-editable column', async ({ page }) => {
  await page.goto('/components/grid/GRID-A14-F01/');
  const grid = page.getByRole('grid', { name: 'Products' });
  await grid.getByRole('gridcell', { name: 'SKU-001', exact: true }).dblclick();
  await expect(grid.getByRole('textbox')).toHaveCount(0);
});
