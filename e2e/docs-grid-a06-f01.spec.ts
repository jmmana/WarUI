import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('keeps the rendered row count bounded while scrolling a huge grid', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A06-F01/');
  const grid = page.getByRole('grid', { name: 'Tickets' });
  const readout = page.getByRole('status', { name: 'Row readout' });
  await expect(readout).toContainText('Total rows: 100000');
  await expect(grid).toHaveAttribute('aria-rowcount', '100000');
  await grid.evaluate((el) => {
    el.scrollTop = 3200;
  });
  await expect(readout).toContainText('first 97');
  await expect(grid.locator('[aria-rowindex="101"]')).toHaveCount(1);
  expect(await grid.getByRole('row').count()).toBeLessThanOrEqual(17);
  await page.getByLabel('Row count').selectOption('1000000');
  await expect(grid).toHaveAttribute('aria-rowcount', '1000000');
  expect(await grid.getByRole('row').count()).toBeLessThanOrEqual(17);
  await page.getByLabel('Row count').selectOption('100');
  await page.getByLabel('Virtualization').uncheck();
  await expect(grid.getByRole('row')).toHaveCount(100);
});
