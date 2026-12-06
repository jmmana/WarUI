import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('adds a marked row, keeps it under a filter and cancels it', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A14-F22/');
  await page.getByLabel('Start editing the new row immediately').uncheck();
  const summary = page.getByRole('status', { name: 'Change summary' });
  await expect(summary).toHaveText('0 new rows');
  await page.getByRole('button', { name: 'Add row', exact: true }).click();
  await expect(summary).toHaveText('1 new row');
  await expect(
    page.getByRole('status', { name: 'New row announcement' }),
  ).toContainText('New row added');
  const grid = page.getByRole('grid', { name: 'Expenses' });
  await expect(
    grid.getByRole('gridcell', { name: /New: New expense/ }).first(),
  ).toBeVisible();
  await page.getByLabel('Filter description').fill('lunch');
  await expect(
    grid.getByRole('gridcell', { name: /New: New expense/ }).first(),
  ).toBeVisible();
  await expect(page.locator('pre[aria-label="Pending changes"]')).toContainText(
    '"type": "add"',
  );
  await page.getByRole('button', { name: 'Cancel last new row' }).click();
  await expect(summary).toHaveText('0 new rows');
});

test('swaps the temporary id and creates a row from the placeholder', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A14-F22/');
  await page.getByLabel('Start editing the new row immediately').uncheck();
  await page.getByRole('button', { name: 'Add row', exact: true }).click();
  await page.getByRole('button', { name: 'Swap temporary ID' }).click();
  await expect(
    page.getByRole('status', { name: 'Temporary ID swap' }),
  ).toContainText('new-1 → 1001');
  await page.getByLabel('Pinned new-row placeholder').check();
  const summary = page.getByRole('status', { name: 'Change summary' });
  await page.getByLabel('New row description').fill('Taxi');
  await expect(summary).toHaveText('1 new row');
});
