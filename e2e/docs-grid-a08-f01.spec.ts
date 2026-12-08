import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

async function drag(
  page: import('@playwright/test').Page,
  id: string,
  dx: number,
) {
  const handle = page.locator(`[data-resize-handle="${id}"]`);
  const box = (await handle.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx / 2, y);
  await page.mouse.move(x + dx, y);
  await page.mouse.up();
}

test('resizes a column by dragging and keeps body cells in sync', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A08-F01/');
  const grid = page.getByRole('grid', { name: 'Customers' });
  const header = grid.getByRole('columnheader', { name: 'Name' });
  const cell = grid.locator('[data-column="name"]').first();
  expect((await header.boundingBox())!.width).toBeCloseTo(120, 0);
  await drag(page, 'name', 60);
  expect((await header.boundingBox())!.width).toBeCloseTo(180, 0);
  expect((await cell.boundingBox())!.width).toBeCloseTo(180, 0);
  const log = page.getByRole('log', { name: 'Event log' });
  await expect(log).toContainText(
    'columnResized name 120->180 source=pointer finished=true',
  );
  await expect(
    page.getByRole('status', { name: 'Resize status' }),
  ).toContainText('180 pixels');
});

test('a non-resizable column has no handle and ignores dragging', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A08-F01/');
  await page.getByLabel("Resizable on 'Name' only").check();
  await expect(page.locator('[data-resize-handle="email"]')).toBeHidden();
  await expect(page.locator('[data-resize-handle="name"]')).toBeVisible();
  const email = page.getByRole('columnheader', { name: 'Email' });
  const eb = (await email.boundingBox())!;
  await page.mouse.move(eb.x + eb.width - 1, eb.y + eb.height / 2);
  await page.mouse.down();
  await page.mouse.move(eb.x + eb.width + 50, eb.y + eb.height / 2);
  await page.mouse.up();
  expect((await email.boundingBox())!.width).toBeCloseTo(120, 0);
  await drag(page, 'name', 40);
  expect(
    (await page
      .getByRole('grid', { name: 'Customers' })
      .getByRole('columnheader', { name: 'Name' })
      .boundingBox())!.width,
  ).toBeCloseTo(160, 0);
});
