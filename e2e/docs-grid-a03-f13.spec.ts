import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('splits the name, parses salary and reverts on rejection', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A03-F13/');
  const grid = page.getByRole('grid', { name: 'People' });
  const cell = (row: number, col: number) =>
    grid.locator(`[role=row][data-row="${row}"] [role=gridcell]`).nth(col);
  const edit = async (row: number, col: number, text: string) => {
    await cell(row, col).dblclick();
    const input = page.getByRole('textbox');
    await input.fill(text);
    await input.press('Enter');
  };
  await edit(0, 0, 'Grace Brewster Hopper');
  await expect(cell(0, 2)).toHaveText('Grace');
  await expect(cell(0, 3)).toHaveText('Brewster Hopper');
  await edit(1, 1, '1,200');
  await expect(cell(1, 1)).toHaveText('1200');
  await expect(page.getByRole('status', { name: 'Change log' })).toContainText(
    'p2.salary: 1100 -> 1200',
  );
  await page.getByLabel('Setter rejects changes').check();
  await edit(1, 0, 'No Change');
  await expect(page.getByRole('status', { name: 'Rejected edit' })).toHaveText(
    'Change to fullName was rejected',
  );
  await expect(cell(1, 0)).toHaveText('Alan Turing');
  await expect(cell(1, 0)).toBeFocused();
});
