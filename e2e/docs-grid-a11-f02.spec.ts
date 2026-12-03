import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('toggles rows with Ctrl+click and resets on a plain click', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A11-F02/');
  const count = page.getByRole('status', { name: 'Selection count' });
  const grid = page.getByRole('grid', { name: 'Employees' });
  await expect(count).toHaveText('0 selected');
  await expect(grid).toHaveAttribute('aria-multiselectable', 'true');
  await grid.getByRole('row', { name: 'Employee 2', exact: true }).click();
  await grid
    .getByRole('row', { name: 'Employee 5', exact: true })
    .click({ modifiers: ['Control'] });
  await expect(count).toHaveText('2 selected');
  await grid
    .getByRole('row', { name: 'Employee 2', exact: true })
    .click({ modifiers: ['Control'] });
  await expect(count).toHaveText('1 selected');
  await grid.getByRole('row', { name: 'Employee 9', exact: true }).click();
  await expect(count).toHaveText('1 selected');
  await expect(
    grid.getByRole('row', { name: 'Employee 9', exact: true }),
  ).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('button', { name: 'Clear selection' }).click();
  await expect(count).toHaveText('0 selected');
});

test('click trigger toggles on a plain click', async ({ page }) => {
  await page.goto('/components/grid/GRID-A11-F02/');
  await page.getByLabel('Multi-select trigger').selectOption('click');
  const grid = page.getByRole('grid', { name: 'Employees' });
  const count = page.getByRole('status', { name: 'Selection count' });
  await grid.getByRole('row', { name: 'Employee 1', exact: true }).click();
  await grid.getByRole('row', { name: 'Employee 3', exact: true }).click();
  await expect(count).toHaveText('2 selected');
  await grid.getByRole('row', { name: 'Employee 1', exact: true }).click();
  await expect(count).toHaveText('1 selected');
});

test('uses the Meta key on a macOS platform and ignores Ctrl+click', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A11-F02/');
  await page.getByLabel('Platform modifier').selectOption('mac');
  await expect(page.getByText('Modifier: Cmd')).toBeVisible();
  const grid = page.getByRole('grid', { name: 'Employees' });
  const count = page.getByRole('status', { name: 'Selection count' });
  await grid.getByRole('row', { name: 'Employee 1', exact: true }).click();
  await grid
    .getByRole('row', { name: 'Employee 4', exact: true })
    .click({ modifiers: ['Meta'] });
  await expect(count).toHaveText('2 selected');
  await grid
    .getByRole('row', { name: 'Employee 6', exact: true })
    .click({ modifiers: ['Control'] });
  await expect(count).toHaveText('2 selected');
});
