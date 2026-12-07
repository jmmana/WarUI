import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

const cell = (page: import('@playwright/test').Page, row: number) =>
  page
    .getByRole('grid', { name: 'Invoices' })
    .locator(
      `[role=row][aria-rowindex="${row + 2}"] [role=gridcell][aria-colindex="3"]`,
    );

test('shows aggregates of raw values and hides them for one cell', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A12-F06/');
  const status = page.getByRole('status', { name: 'Selection aggregates' });
  await cell(page, 0).click();
  await expect(status).toContainText('Select 2 or more cells');
  await cell(page, 0).dragTo(cell(page, 4));
  await expect(status).toContainText('Count: 4');
  await expect(status).toContainText('Sum: 400');
  await expect(status).toContainText('Min: 49.5');
  await expect(status).toContainText('Max: 250.5');
});

test('counts overlapping cells once unless dedupe is off', async ({ page }) => {
  await page.goto('/components/grid/GRID-A12-F06/');
  const status = page.getByRole('status', { name: 'Selection aggregates' });
  const select = async () => {
    await cell(page, 0).dragTo(cell(page, 1));
    await page.keyboard.down('Control');
    await cell(page, 1).hover();
    await page.mouse.down();
    await cell(page, 2).hover();
    await page.mouse.up();
    await page.keyboard.up('Control');
  };
  await select();
  await expect(status).toContainText('Count: 3');
  await expect(status).toContainText('Sum: 350.5');
  await page.getByLabel('Dedupe overlapping cells').uncheck();
  await select();
  await expect(status).toContainText('Count: 4');
  await expect(status).toContainText('Sum: 601');
});

test('hides unchecked aggregates and moves the bar to the top', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A12-F06/');
  await page.getByLabel('Sum', { exact: true }).uncheck();
  await page.getByLabel('Position').selectOption('top');
  const status = page.getByRole('status', { name: 'Selection aggregates' });
  await cell(page, 0).dragTo(cell(page, 1));
  await expect(status).toContainText('Count: 2');
  await expect(status).not.toContainText('Sum');
  const bar = await status.boundingBox();
  const grid = await page.getByRole('grid', { name: 'Invoices' }).boundingBox();
  expect(bar?.y ?? 0).toBeLessThan(grid?.y ?? 0);
});
