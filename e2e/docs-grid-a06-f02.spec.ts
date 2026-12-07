import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test.beforeEach(async ({ page }) => {
  await page.goto('/components/grid/GRID-A06-F02/');
});

test('renders the column virtualizer demo with header and body', async ({
  page,
}) => {
  const grid = page.getByRole('grid', { name: 'Products' });
  await expect(grid).toBeVisible();
  await expect(grid.getByRole('columnheader').first()).toBeVisible();
  const readout = page.getByRole('status', { name: 'Column readout' });
  await expect(readout).toBeVisible();
  await expect(readout).toContainText('Total cols: 500');
});

test('column readout reports a bounded rendered count', async ({ page }) => {
  const readout = page.getByRole('status', { name: 'Column readout' });
  const text = await readout.textContent();
  const match = text?.match(/rendered: (\d+)/);
  expect(match).not.toBeNull();
  const rendered = Number(match![1]);
  expect(rendered).toBeLessThan(50);
  expect(rendered).toBeGreaterThan(0);
});

test('scrolling horizontally updates the rendered column range', async ({
  page,
}) => {
  const readout = page.getByRole('status', { name: 'Column readout' });
  const before = await readout.textContent();
  const firstBefore = Number(before?.match(/first (\d+)/)?.[1] ?? 0);

  await page.getByRole('grid', { name: 'Products' }).evaluate((el) => {
    el.scrollLeft = 1000;
  });
  await expect(readout).not.toHaveText(before ?? '');

  const after = await readout.textContent();
  const firstAfter = Number(after?.match(/first (\d+)/)?.[1] ?? 0);
  expect(firstAfter).toBeGreaterThan(firstBefore);
});

test('turning off virtualization renders all columns up to the cap', async ({
  page,
}) => {
  const toggle = page.getByLabel('Column virtualization');
  await toggle.uncheck();
  await expect(page.getByRole('alert')).toContainText('Virtualization is off');
  const readout = page.getByRole('status', { name: 'Column readout' });
  await expect(readout).toContainText('rendered: 100');
});

test('changing column count updates the readout total', async ({ page }) => {
  const colSelect = page.getByLabel('Column count');
  await colSelect.selectOption('20');
  await expect(
    page.getByRole('status', { name: 'Column readout' }),
  ).toContainText('Total cols: 20');
});

test('uniform width mode produces narrower cells', async ({ page }) => {
  const widthSelect = page.getByLabel('Width mode');
  await widthSelect.selectOption('uniform');
  const readout = page.getByRole('status', { name: 'Column readout' });
  await expect(readout).toContainText('rendered:');
  const text = await readout.textContent();
  const rendered = Number(text?.match(/rendered: (\d+)/)?.[1]);
  expect(rendered).toBeLessThanOrEqual(30);
  expect(rendered).toBeGreaterThan(0);
});
