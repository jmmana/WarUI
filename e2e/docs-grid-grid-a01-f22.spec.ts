import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('keeps logical focus through sort and moves it on delete', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A01-F22/');
  const status = page.getByRole('status', { name: 'Focus position' });
  const grid = page.getByRole('grid', { name: 'People' });
  await expect(grid.locator('[tabindex="0"]')).toHaveCount(1);
  await grid
    .getByRole('gridcell', { name: 'Omar Kowalski', exact: true })
    .click();
  await expect(status).toHaveText('row 0, column name');
  await page.getByRole('button', { name: 'Sort by age' }).click();
  await expect(status).toHaveText('row 0, column name');
  await expect(grid.locator('[tabindex="0"]')).toHaveCount(1);
  await page.getByRole('button', { name: 'Refresh data' }).click();
  await expect(status).toHaveText('row 0, column name');
  await page.getByRole('button', { name: 'Delete focused row' }).click();
  await expect(status).toHaveText('row 1, column name');
  await expect(grid.locator('[tabindex="0"]')).toHaveCount(1);
  await page
    .getByRole('checkbox', { name: 'Restore focus on refresh' })
    .uncheck();
  await page.getByRole('button', { name: 'Sort by age' }).click();
  await grid.getByRole('row').nth(2).getByRole('gridcell').nth(1).click();
  await page.getByRole('button', { name: 'Delete focused row' }).click();
  await expect(status).toHaveText('no focus');
  await expect(grid.locator('[tabindex="0"]')).toHaveCount(1);
});
