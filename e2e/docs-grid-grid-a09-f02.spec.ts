import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('cycles asc, desc, none by default and honors a column override', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A09-F02/');
  const table = page.getByRole('grid', { name: 'Sales' });
  const status = page.getByRole('status', { name: 'Sort status' });
  const next = page.getByLabel('Next state');
  const header = (name: string) =>
    table.getByRole('columnheader', { name: new RegExp(name) });
  const firstRep = () => table.locator('[role=rowgroup] [role=row]').first().getByRole('gridcell').nth(1);
  const original = await firstRep().textContent();
  const sort = (name: string) =>
    header(name);

  await expect(next).toHaveText('Next click on Revenue: ascending');
  await sort('Rep').click();
  await expect(status).toHaveText('Rep, sorted ascending');
  await expect(header('Rep')).toHaveAttribute('aria-sort', 'ascending');
  await expect(next).toHaveText('Next click on Rep: descending');
  await sort('Rep').click();
  await expect(status).toHaveText('Rep, sorted descending');
  await sort('Rep').click();
  await expect(status).toHaveText('Rep, not sorted');
  await expect(header('Rep')).toHaveAttribute('aria-sort', 'none');
  await expect(firstRep()).toHaveText(original ?? '');
  await expect(next).toHaveText('Next click on Rep: ascending');

  await page.getByLabel('Revenue sortingOrder').selectOption('desc-asc');
  await sort('Revenue').click();
  await expect(status).toHaveText('Revenue, sorted descending');
  await sort('Revenue').click();
  await expect(status).toHaveText('Revenue, sorted ascending');
  await sort('Revenue').click();
  await expect(status).toHaveText('Revenue, sorted descending');
});
