import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('recalculates only the dependents of an edited quantity', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A13-F05/');
  const counter = page.getByRole('status', { name: 'Recalculation counter' });
  await expect(counter).toHaveText('Recalculated cells: 0');
  const row = page
    .getByRole('grid', { name: 'Orders' })
    .locator('[role=row][data-row="4"]');
  await row.getByRole('gridcell').nth(1).dblclick();
  await page.getByRole('textbox', { name: /Qty/ }).fill('9');
  await page.getByRole('textbox', { name: /Qty/ }).press('Enter');
  await expect(counter).toHaveText('Recalculated cells: 2');
  await expect(row).toContainText('135');
  await expect(row.getByRole('gridcell').last()).toHaveClass(/is-crash/);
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
