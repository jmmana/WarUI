import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('builds an org chart from a flat list and handles orphans', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A17-F02/');
  const status = page.getByRole('status');
  const grid = page.getByRole('treegrid', { name: 'Org chart' });
  await expect(status).toHaveText('Orphans: none');
  await expect(grid.getByRole('row')).toHaveCount(61);
  await page.getByRole('button', { name: 'Shuffle input order' }).click();
  await expect(grid.getByRole('row')).toHaveCount(61);
  await expect(
    grid.getByRole('row', { name: 'Employee 1', exact: true }),
  ).toHaveAttribute('aria-level', '1');
  await page.getByRole('button', { name: 'Inject orphan row' }).click();
  await expect(status).toHaveText('Orphans: 99');
  await expect(grid.getByRole('row', { name: 'Orphan 99' })).toHaveAttribute(
    'aria-level',
    '1',
  );
  await page.getByLabel('Orphan handling').selectOption('hide');
  await page.getByRole('button', { name: 'Inject orphan row' }).click();
  await expect(status).toHaveText('Orphans: 99');
  await expect(grid.getByRole('row', { name: 'Orphan 99' })).toHaveCount(0);
});
