import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Structured command API', async ({ page }) => {
  await page.goto('/components/grid/GRID-A27-F02/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByRole('button', { name: 'Dry run selectRows' }).click();
  await expect(page.getByRole('status', { name: 'Dry run result' })).toHaveText(
    'rows 2',
  );
  await expect(page.getByRole('status', { name: 'Selected' })).toHaveCount(0);
  await page
    .getByRole('button', { name: 'Run selectRows', exact: true })
    .click();
  await expect(
    page.getByRole('status', { name: 'Run result', exact: true }),
  ).toHaveText('rows 2');
  await page.getByRole('button', { name: 'Sort by age' }).click();
  await expect(
    page.getByRole('columnheader', { name: /Age/ }).first(),
  ).toHaveAttribute('aria-sort', 'descending');
});
