import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('draws only the columns in view and reaches the last one', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A06-F02/');
  const grid = page.getByRole('grid', { name: 'Sensor readings' });
  const headers = grid.getByRole('columnheader');
  await expect(grid).toHaveAttribute('aria-colcount', '501');
  await expect(headers.first()).toHaveText('Station');
  expect(await headers.count()).toBeLessThan(40);

  await grid.evaluate((element) => {
    element.scrollLeft = 20_000;
  });
  await expect(
    grid.getByRole('columnheader', { name: 'Sensor 190' }),
  ).toBeAttached();
  await expect(headers.first()).toBeInViewport();

  await grid.getByRole('gridcell').first().click();
  await page.keyboard.press('End');
  const last = grid.getByRole('columnheader', { name: 'Sensor 500' });
  await expect(last).toBeInViewport();
});
