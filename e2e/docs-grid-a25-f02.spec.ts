import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('switches theme keeping scroll, selection and editor state', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A25-F02/');
  const grid = page.getByRole('grid', { name: 'Orders' });
  const editor = page.getByLabel('Cell editor');
  const log = page.getByRole('log', { name: 'Theme event log' });
  const row3 = page.getByRole('checkbox', {
    name: 'Select row 3',
    exact: true,
  });
  await row3.check();
  await editor.fill('edited value');
  const before = await grid.evaluate((el) => {
    el.scrollTop = 199 * 24;
    (el.firstElementChild as HTMLElement & { marker?: string }).marker = 'kept';
    return el.scrollTop;
  });
  await page.getByRole('main').getByRole('radio', { name: 'Dark' }).check();
  await expect(log.getByRole('listitem')).toHaveCount(1);
  await expect(log).toContainText('themechange: light → dark');
  await expect(editor).toHaveValue('edited value');
  const after = await grid.evaluate((el) => ({
    top: el.scrollTop,
    marker: (el.firstElementChild as HTMLElement & { marker?: string }).marker,
  }));
  expect(after.top).toBe(before);
  expect(after.marker).toBe('kept');
  // Rows are windowed: scroll back to see the selection again.
  await grid.evaluate((el) => {
    el.scrollTop = 0;
  });
  await expect(row3).toBeChecked();
});
