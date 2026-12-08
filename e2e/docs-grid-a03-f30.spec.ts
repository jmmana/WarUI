import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('push, splice and a two-field batch publish keyed updates', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A03-F30/');
  const list = page.getByRole('grid', { name: 'Task rows' });
  const status = page.getByRole('status', { name: 'Binding status' });
  await page.getByRole('button', { name: 'Push a row' }).click();
  await expect(list.getByRole('row')).toHaveCount(5); // header + 4
  await expect(status).toHaveText('1 added');
  await page.getByRole('button', { name: 'Splice out the second row' }).click();
  await expect(list.getByRole('row')).toHaveCount(4);
  await expect(
    list.getByRole('gridcell', { name: 't2', exact: true }),
  ).toHaveCount(0);
  await expect(status).toHaveText('1 removed');
  const count = page.getByLabel('Commit count');
  await expect(count).toHaveText('Commits: 2');
  await page
    .getByRole('button', { name: 'Change status of the first row' })
    .click();
  const first = list.getByRole('row').nth(1);
  await expect(first.getByRole('gridcell')).toHaveText([
    't1',
    'Write spec *',
    'done',
  ]);
  await expect(count).toHaveText('Commits: 3');
});

test('has no axe violations', async ({ page, browserName }) => {
  test.skip(browserName === 'firefox', 'axe is covered in other browsers');
  await page.goto('/components/grid/GRID-A03-F30/');
  const results = await new AxeBuilder({ page }).include('#preview').analyze();
  expect(results.violations).toEqual([]);
});
