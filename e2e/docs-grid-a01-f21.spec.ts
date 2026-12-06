import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('removes foreign nodes from the owned body and keeps slot content', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A01-F21/');
  const grid = page.getByRole('grid', { name: 'Owned DOM' });
  await expect(grid.getByRole('gridcell').first()).toBeVisible();
  await expect(page.getByRole('grid', { name: 'People' })).toBeVisible();
  await page.getByLabel('Ownership overlay').check();
  await page.getByLabel('Toolbar content').fill('Hello toolbar');
  await expect(page.getByText('Hello toolbar', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Inject a foreign node' }).click();
  await expect(grid.getByText('Foreign node')).toBeVisible();
  await page.getByRole('button', { name: 'Add row' }).click();
  await expect(grid.getByText('Foreign node')).toHaveCount(0);
  await expect(
    page.getByRole('status', { name: 'Ownership status' }),
  ).toContainText('removed a foreign node');
  await expect(
    page.getByRole('status', { name: 'Ownership status' }),
  ).toContainText('Toolbar node kept: yes');
  await expect(page.getByText('Hello toolbar', { exact: true })).toBeVisible();
  await expect(
    grid.getByRole('gridcell', { name: 'New person 41', exact: true }),
  ).toBeVisible();
});
