import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('lists dependencies with licenses and the runtime count', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A29-F21/');
  await expect(
    page.getByRole('status', { name: 'Dependency summary' }),
  ).toContainText('Runtime dependencies:');
  const table = page.getByRole('grid', { name: 'Dependencies' });
  await expect(
    table.getByRole('columnheader', { name: 'Advisory' }),
  ).toBeVisible();
  await page.getByLabel('Dependency kind').selectOption('runtime');
  await expect(
    table.getByRole('gridcell', { name: 'Development' }),
  ).toHaveCount(0);
  await page.getByLabel('License contains').fill('BSD');
  await expect(
    table.getByRole('gridcell', { name: /BSD/ }).first(),
  ).toBeVisible();
  await expect(
    table.getByRole('gridcell', { name: 'MIT', exact: true }),
  ).toHaveCount(0);
});
