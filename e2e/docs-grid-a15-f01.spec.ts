import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('marks an invalid quantity, keeps it and clears it after correction', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A15-F01/');
  const grid = page.getByRole('grid', { name: 'Products' });
  const cell = grid.locator('[role=row][data-row="0"] [role=gridcell]').nth(1);
  const status = page.getByRole('status', { name: 'Validation status' });
  await expect(cell).not.toHaveAttribute('aria-invalid', 'true');
  await cell.dblclick();
  await page.getByRole('textbox').fill('-3');
  await page.getByRole('textbox').press('Enter');
  await expect(cell).toHaveAttribute('aria-invalid', 'true');
  await expect(cell).toContainText('-3');
  await expect(status).toContainText('min');
  await cell.dblclick();
  await page.getByRole('textbox').fill('5');
  await page.getByRole('textbox').press('Enter');
  await expect(cell).not.toHaveAttribute('aria-invalid', 'true');
  await expect(status).toContainText('0 invalid cells');
});

test('re-validates on a new minimum and clears errors when disabled', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A15-F01/');
  const status = page.getByRole('status', { name: 'Validation status' });
  await page.getByLabel('Minimum value').fill('5');
  await page.getByLabel('Minimum value').press('Tab');
  await expect(status).toContainText('4 invalid cells');
  await page.getByRole('checkbox', { name: 'Enable validator' }).uncheck();
  await expect(status).toContainText('0 invalid cells');
});
