import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test.beforeEach(async ({ page }) => {
  await page.goto('/components/grid/GRID-A02-F04/');
});

test('renders the React component demo with grid and event log', async ({
  page,
}) => {
  await expect(page.getByRole('grid', { name: 'Data grid' })).toBeVisible();
  // The event log starts empty; verify it is attached to the DOM.
  await expect(page.getByRole('log', { name: 'Event log' })).toBeAttached();
});

test('clicking a cell fires onCellClick and logs it', async ({ page }) => {
  const grid = page.getByRole('grid', { name: 'Data grid' });
  await grid.getByRole('gridcell').first().click();
  await expect(page.getByRole('log', { name: 'Event log' })).toContainText(
    'cellClick',
  );
});

test('adding a row updates the grid', async ({ page }) => {
  const readout = page.getByRole('status', { name: 'Prop diff log' });
  await page.getByRole('button', { name: 'Add row (rowData changes)' }).click();
  await expect(readout).toContainText('rowData');
  await expect(readout).toContainText('rows');
});

test('toggling columns updates the diff log', async ({ page }) => {
  const readout = page.getByRole('status', { name: 'Prop diff log' });
  await page
    .getByRole('button', { name: 'Toggle column (columns changes)' })
    .click();
  await expect(readout).toContainText('columns');
});

test('changing theme updates the diff log', async ({ page }) => {
  const readout = page.getByRole('status', { name: 'Prop diff log' });
  await page
    .getByRole('button', { name: 'Change theme (simple prop)' })
    .click();
  await expect(readout).toContainText('theme');
});

test('selection change fires onSelectionChange', async ({ page }) => {
  const grid = page.getByRole('grid', { name: 'Data grid' });
  await grid.getByRole('gridcell').first().click();
  await expect(page.getByRole('log', { name: 'Event log' })).toContainText(
    'selectionChange',
  );
});
