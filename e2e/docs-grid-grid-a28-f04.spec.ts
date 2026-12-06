import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('runs the standard suite and fills the results table', async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.goto('/components/grid/GRID-A28-F04/');
  await expect(
    page.getByRole('grid', { name: 'Standard dataset' }),
  ).toBeVisible();
  const operations = page.getByRole('group', { name: 'Operations' });
  await expect(operations.getByRole('checkbox')).toHaveCount(5);
  const status = page.getByRole('status', { name: 'Suite status' });
  const table = page.getByRole('table', { name: 'Suite results' });
  await page.getByRole('button', { name: 'Run suite' }).click();
  await expect(status).toContainText('Suite complete: 5 operations', {
    timeout: 60000,
  });
  await expect(table.getByRole('row')).toHaveCount(6);
  await expect(
    table.getByRole('columnheader', { name: 'p50 (ms)' }),
  ).toBeVisible();
  await expect(
    table.getByRole('columnheader', { name: 'p95 (ms)' }),
  ).toBeVisible();
  await operations.getByRole('checkbox', { name: 'Sort' }).uncheck();
  await page.getByRole('button', { name: 'Run suite' }).click();
  await expect(status).toContainText('Suite complete: 4 operations', {
    timeout: 60000,
  });
  await expect(table.getByRole('row')).toHaveCount(5);
});
