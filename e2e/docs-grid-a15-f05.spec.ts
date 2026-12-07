import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('marks both date cells and the row header for a cross-field error', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A15-F05/');
  const status = page.getByRole('status', { name: 'Row validation status' });
  await expect(status).toHaveText('1 invalid rows');
  const grid = page.getByRole('grid', { name: 'Projects' });
  const cell = (row: number, column: number) =>
    grid.locator(`[role=row][data-row="${row}"] [role=gridcell]`).nth(column);
  const edit = async (row: number, column: number, text: string) => {
    await cell(row, column).dblclick();
    const editor = page.getByRole('textbox');
    await editor.fill(text);
    await editor.press('Enter');
  };
  const start = cell(0, 1);
  const end = cell(0, 2);
  await edit(0, 2, '2024-01-01');
  await expect(status).toHaveText('2 invalid rows');
  await expect(start).toHaveAttribute('aria-invalid', 'true');
  await expect(end).toHaveAttribute('aria-invalid', 'true');
  await expect(cell(0, 0)).toHaveAttribute(
    'aria-invalid',
    'true',
  );
  await edit(0, 1, '2023-01-01');
  await expect(status).toHaveText('1 invalid rows');
  await expect(end).toHaveAttribute('aria-invalid', 'false');
  await expect(cell(1, 3)).toHaveAttribute(
    'aria-invalid',
    'true',
  );
});
