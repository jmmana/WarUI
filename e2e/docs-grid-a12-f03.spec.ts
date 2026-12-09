import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('adds ranges with Ctrl and toggles add mode with Shift+F8', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A12-F03/');
  const grid = page.getByRole('grid', { name: 'People' });
  const status = page.getByRole('status', { name: 'Range announcement' });
  await expect(status).toHaveText('1 range selected');
  const cells = grid.getByRole('gridcell');
  await cells.nth(12).click({ modifiers: ['Control'] });
  await expect(status).toHaveText('2 ranges selected');
  await cells.nth(0).focus();
  await page.keyboard.press('Shift+F8');
  await expect(status).toHaveText('Add mode on');
  await cells.nth(20).click();
  await expect(status).toHaveText('3 ranges selected');
  await page.keyboard.press('Shift+F8');
  await expect(status).toHaveText('Add mode off');
});
