import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('applies input changes, logs outputs and destroys the host', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A02-F09/');
  const elementGrid = page.getByRole('grid', { name: 'Data grid' });
  const status = page.getByRole('status', { name: 'Host status' });
  const log = page.getByRole('log', { name: 'Outputs log' });
  await expect(status).toHaveText('Rows: 2, columns: 1, theme: light');
  await page.getByRole('button', { name: 'Change rowData' }).click();
  await expect(status).toHaveText('Rows: 3, columns: 1, theme: light');
  await expect(
    elementGrid.getByRole('gridcell', { name: 'Gamma', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Toggle column input' }).click();
  await expect(status).toHaveText('Rows: 3, columns: 3, theme: light');
  await page.getByRole('button', { name: 'Change global options' }).click();
  await expect(status).toHaveText('Rows: 3, columns: 3, theme: dark');
  await elementGrid
    .getByRole('gridcell', { name: 'Gamma', exact: true })
    .click();
  await expect(log).toContainText('cellClick');
  await expect(log).toContainText('selectionChange');
  await page.getByRole('button', { name: 'Destroy host' }).click();
  await expect(status).toHaveText('Destroyed');
  await expect(elementGrid).toHaveCount(0);
  await expect(log).toContainText('destroy');
});
