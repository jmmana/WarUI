import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('recalculates only the dependents of an edited quantity', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A13-F05/');
  const counter = page.getByRole('status', { name: 'Recalculation counter' });
  await expect(counter).toHaveText('Recalculated cells: 0');
  await page.getByLabel('Qty row 5').fill('9');
  await expect(counter).toHaveText('Recalculated cells: 2');
  const row = page.getByRole('row').filter({
    has: page.getByRole('rowheader', { name: 'Row 5', exact: true }),
  });
  await expect(row).toContainText('135');
  await expect(row.getByRole('cell').last()).toHaveAttribute(
    'data-flash',
    'true',
  );
  await page.getByRole('button', { name: 'Full recalc' }).click();
  await expect(counter).toHaveText('Recalculated cells: 1001');
});

test('lists precedents and dependents of the selected cell', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A13-F05/');
  await page
    .getByRole('checkbox', { name: 'Trace precedents and dependents' })
    .check();
  const precedents = page.getByRole('list', { name: 'Precedents' });
  await expect(precedents).toContainText('A5');
  await expect(precedents).toContainText('B5');
  await expect(page.getByRole('list', { name: 'Dependents' })).toContainText(
    'C1001',
  );
});
