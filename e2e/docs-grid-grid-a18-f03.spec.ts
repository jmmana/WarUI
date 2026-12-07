import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('generates pivot columns from the data, nests headers and adds a new year', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A18-F03/');
  const status = page.getByRole('status', { name: 'Result columns' });
  const table = page.getByRole('grid', { name: 'Pivot result' });
  await expect(status).toHaveText('4 result columns');
  await expect(
    table.getByRole('columnheader', {
      name: '2021, Revenue (Sum)',
      exact: true,
    }),
  ).toBeVisible();
  await page.getByLabel('Column key sort').selectOption('desc');
  await expect(table.getByRole('columnheader').nth(1)).toHaveText(
    '2024, Revenue (Sum)',
  );
  await page.getByLabel('Add a second column field').check();
  await expect(status).toHaveText('16 result columns');
  await expect(
    table
      .getByRole('columnheader', {
        name: '2023, Q2, Revenue (Sum)',
        exact: true,
      })
      .first(),
  ).toBeVisible();
  await page.getByLabel('Add a second column field').uncheck();
  await page
    .getByRole('button', { name: 'Inject a row with year 2025' })
    .click();
  await expect(status).toHaveText('5 result columns');
  await expect(
    table.getByRole('columnheader', {
      name: '2025, Revenue (Sum)',
      exact: true,
    }),
  ).toBeVisible();
});
