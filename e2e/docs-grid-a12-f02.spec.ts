import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('extends, jumps, selects all and collapses with the keyboard', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A12-F02/');
  const grid = page.getByRole('grid', { name: 'Spreadsheet' });
  const status = page.getByRole('status', { name: 'Range announcement' });
  const anchor = grid.locator('[data-row="1"] [data-col="1"]');
  await anchor.focus();
  await anchor.press('Shift+ArrowDown');
  await expect(status).toHaveText('B2 to B3, 2 rows selected');
  await anchor.press('Control+Shift+ArrowDown');
  await expect(status).toHaveText('B2 to B5, 4 rows selected');
  await anchor.press('Escape');
  await expect(status).toHaveText('B2 selected');
  await anchor.press('Control+A');
  await expect(status).toHaveText(
    'B2 to F14, 14 rows by 6 columns selected'.replace('B2', 'A1'),
  );
  await expect(
    page
      .getByRole('list', { name: 'Keyboard shortcuts' })
      .getByRole('listitem'),
  ).not.toHaveCount(0);
});
