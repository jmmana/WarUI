import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('qty recomputes the chain and declarations off go stale', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A03-F14/');
  const grid = page.getByRole('grid', { name: 'Invoice' });
  const cell = (row: number, col: number) =>
    grid.locator(`[role=row][data-row="${row}"] [role=gridcell]`).nth(col);
  const edit = async (row: number, col: number, text: string) => {
    await cell(row, col).dblclick();
    const input = page.getByRole('textbox');
    await input.fill(text);
    await input.press('Enter');
  };
  await expect(cell(0, 4)).toHaveText('22');
  await edit(0, 0, '3');
  await expect(cell(0, 2)).toHaveText('30');
  await expect(cell(0, 4)).toHaveText('33');
  await expect(cell(1, 4)).toHaveText('5.5');
  await expect(
    page.getByRole('status', { name: 'Recomputed columns' }),
  ).toHaveText('Recomputed: sub, tax, total');
  await page.getByLabel('dependsOn declarations on').uncheck();
  await edit(1, 0, '4');
  await expect(cell(1, 2)).toHaveText('5');
  await expect(
    page.getByRole('status', { name: 'Recomputed columns' }),
  ).toHaveText('Recomputed: none');
});
