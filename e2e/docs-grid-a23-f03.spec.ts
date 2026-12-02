import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('navigates with a roving tabindex and restores focus on re-entry', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A23-F03/');
  const grid = page.getByRole('grid', { name: 'Keyboard grid' });
  const stops = grid.locator(
    '[role=gridcell][tabindex="0"], [role=columnheader][tabindex="0"]',
  );
  await expect(stops).toHaveCount(1);
  const cell = (name: string) =>
    grid.getByRole('gridcell', { name, exact: true });
  await expect(cell('R1C1')).toHaveAttribute('tabindex', '0');
  await page
    .getByRole('button', { name: 'Focus cell (row 50, col 3)' })
    .click();
  await expect(cell('R50C3')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(cell('R50C4')).toBeFocused();
  await expect(page.getByRole('status', { name: 'Focused cell' })).toHaveText(
    'Row 50, column 4',
  );
  await page.keyboard.press('Control+End');
  await expect(cell('R200C10')).toBeFocused();
  await page.keyboard.press('Home');
  await expect(cell('R200C1')).toBeFocused();
  await page.keyboard.press('PageUp');
  await expect(cell('R190C1')).toBeFocused();
  await expect(stops).toHaveCount(1);
  await expect(
    page.getByRole('log', { name: 'Key log' }).getByRole('listitem').first(),
  ).toHaveText('PageUp');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'After grid' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(cell('R190C1')).toBeFocused();
});
