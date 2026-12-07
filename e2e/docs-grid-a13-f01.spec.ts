import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('evaluates formulas only when enabled and allowed', async ({ page }) => {
  await page.goto('/components/grid/GRID-A13-F01/');
  const table = page.getByRole('grid', { name: 'Budget' });
  await expect(
    table.getByRole('gridcell', { name: '28', exact: true }),
  ).toBeVisible();
  await page.getByRole('checkbox', { name: 'formulas.enabled' }).uncheck();
  await expect(
    table.getByRole('gridcell', { name: '=B3*C3', exact: true }),
  ).toBeVisible();
  await page.getByRole('checkbox', { name: 'formulas.enabled' }).check();
  await expect(
    table.getByRole('gridcell', { name: '28', exact: true }),
  ).toBeVisible();
  await page
    .getByRole('checkbox', { name: 'allowFormulas on Total' })
    .uncheck();
  await expect(
    table.getByRole('gridcell', { name: '=B3*C3', exact: true }),
  ).toBeVisible();
});

test('fires formulaCommitted once per committed formula', async ({ page }) => {
  await page.goto('/components/grid/GRID-A13-F01/');
  const log = page.getByRole('status', { name: 'Formula log' });
  await expect(log).toHaveText('0 formulas committed');
  await page.getByRole('button', { name: 'Commit formula' }).click();
  await expect(log).toHaveText('1 formulas committed');
  await expect(
    page.getByRole('grid', { name: 'Budget' }).getByRole('row').nth(1),
  ).toContainText('12');
});
