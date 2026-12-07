import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('selects one row by click, deselects on demand and ignores buttons', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A11-F01/');
  const grid = page.getByRole('grid', { name: 'Tickets' });
  const detail = page.getByRole('status', { name: 'Ticket detail' });
  const selected = grid.getByRole('row', { selected: true });
  await expect(grid).toHaveAttribute('aria-multiselectable', 'false');
  await expect(detail).toHaveText('Nothing selected');
  await grid.getByRole('gridcell', { name: 'T-3', exact: true }).click();
  await expect(selected).toHaveCount(1);
  await expect(detail).toHaveText('T-3: Subject 3');
  await grid.getByRole('gridcell', { name: 'T-4', exact: true }).click();
  await expect(selected).toHaveCount(1);
  await expect(detail).toHaveText('T-4: Subject 4');
  await grid.getByRole('gridcell', { name: 'T-4', exact: true }).click();
  await expect(detail).toHaveText('T-4: Subject 4');
  await page.getByLabel('Allow deselect on click').check();
  await grid.getByRole('gridcell', { name: 'T-4', exact: true }).click();
  await expect(selected).toHaveCount(0);
  await expect(detail).toHaveText('Nothing selected');
  await grid.getByRole('gridcell', { name: 'T-5', exact: true }).click();
  await grid.getByRole('button', { name: 'Open T-6' }).click();
  await expect(page.getByRole('status', { name: 'Row action' })).toHaveText(
    'Opened T-6',
  );
  await expect(detail).toHaveText('T-5: Subject 5');
  await page.getByLabel('Selection mode').selectOption('none');
  await expect(detail).toHaveText('Nothing selected');
  await grid.getByRole('gridcell', { name: 'T-7', exact: true }).click();
  await expect(detail).toHaveText('Nothing selected');
});
