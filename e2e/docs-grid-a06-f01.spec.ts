import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('keeps the rendered row count bounded while scrolling a huge grid', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A06-F01/');
  const grid = page.getByRole('grid', { name: 'Tickets' });
  const readout = page.getByRole('status', { name: 'Row readout' });
  await expect(readout).toContainText('Total rows: 100000');
  await expect(grid).toHaveAttribute('aria-rowcount', '100001');
  await grid.evaluate((el) => {
    el.scrollTop = 3400;
  });
  await expect(readout).not.toContainText('first 0,');
  expect(await grid.getByRole('row').count()).toBeLessThanOrEqual(40);
  await page.getByLabel('Row count').selectOption('10000');
  await expect(readout).toContainText('Total rows: 10000');
  await page.getByLabel('Row count').selectOption('100');
  await page.getByLabel('Virtualization', { exact: true }).uncheck();
  await expect(readout).toContainText('rendered: 100');
});
