import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('sorts by header click, reverses, replaces and ignores non-sortable headers', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A09-F01/');
  const table = page.getByRole('grid', { name: 'Employees' });
  const status = page.getByRole('status', { name: 'Sort status' });
  const salaries = async () =>
    await table
      .locator('[role=rowgroup] [role=row]')
      .evaluateAll((rows) =>
        rows.map((r) =>
          Number(r.querySelectorAll('[role=gridcell]')[3]?.textContent),
        ),
      );
  const header = (name: string) =>
    table.getByRole('columnheader', { name: new RegExp(name) });
  await expect(status).toHaveText('Not sorted');
  await expect(header('Salary')).toHaveAttribute('aria-sort', 'none');
  await header('Salary').click();
  await expect(header('Salary')).toHaveAttribute('aria-sort', 'ascending');
  let values = await salaries();
  expect(values).toEqual([...values].sort((a, b) => a - b));
  await header('Salary').click();
  await expect(header('Salary')).toHaveAttribute('aria-sort', 'descending');
  values = await salaries();
  expect(values).toEqual([...values].sort((a, b) => b - a));
  await header('Name').click();
  await expect(header('Name')).toHaveAttribute('aria-sort', 'ascending');
  await expect(header('Salary')).toHaveAttribute('aria-sort', 'none');
  await expect(status).toHaveText('Sorted by Name, ascending');
  await page.getByRole('button', { name: 'Reset sort' }).click();
  await expect(status).toHaveText('Not sorted');
  await page.getByLabel('Salary column sortable').uncheck();
  await header('Salary').click();
  await expect(status).toHaveText('Not sorted');
  await page.getByLabel('defaultColDef.sortable').uncheck();
  await header('Name').click();
  await expect(status).toHaveText('Not sorted');
});
