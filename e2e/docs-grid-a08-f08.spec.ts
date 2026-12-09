import { expect, test, type Page } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

const headers = (page: Page) =>
  page.getByRole('grid', { name: 'Tickets' }).getByRole('columnheader');

async function dragHeader(
  page: Page,
  name: string,
  toX: (box: { x: number; width: number }) => number,
  release = true,
) {
  const grid = page.getByRole('grid', { name: 'Tickets' });
  const header = grid.getByRole('columnheader', { name, exact: true });
  const box = (await header.boundingBox())!;
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width / 2, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 10, y, { steps: 3 });
  await page.mouse.move(toX(box), y, { steps: 5 });
  if (release) await page.mouse.up();
}

test('reorders a column by dragging and logs the move', async ({ page }) => {
  await page.goto('/components/grid/GRID-A08-F08/');
  await page.getByLabel('Animate moves').uncheck();
  const grid = page.getByRole('grid', { name: 'Tickets' });
  const origin = (await grid.boundingBox())!.x;
  // Drop between the 'ID' and 'Name' header slots: slot 1.
  await dragHeader(page, 'Priority', () => origin + 120 + 5);
  await expect(headers(page).nth(1)).toHaveText('Priority');
  await expect(page.getByRole('log', { name: 'Event log' })).toContainText(
    'columnMoved priority 2->1 source=pointer',
  );
  await expect(
    grid
      .locator('[role=rowgroup] [role=row]')
      .first()
      .getByRole('gridcell')
      .nth(1),
  ).toHaveText('Priority 1');
});

test('Escape cancels the drag with no change or event', async ({ page }) => {
  await page.goto('/components/grid/GRID-A08-F08/');
  const origin = (await page
    .getByRole('grid', { name: 'Tickets' })
    .boundingBox())!.x;
  await dragHeader(page, 'Priority', () => origin + 125, false);
  await page.keyboard.press('Escape');
  await page.mouse.up();
  await expect(headers(page).nth(2)).toHaveText('Priority');
  await expect(
    page.getByRole('log', { name: 'Event log' }).locator('li'),
  ).toHaveCount(0);
});

test('a non-movable column does not start a drag', async ({ page }) => {
  await page.goto('/components/grid/GRID-A08-F08/');
  await page.getByLabel("'ID' movable").uncheck();
  const origin = (await page
    .getByRole('grid', { name: 'Tickets' })
    .boundingBox())!.x;
  await dragHeader(page, 'ID', () => origin + 130 * 3);
  await expect(headers(page).nth(0)).toHaveText('ID');
  await expect(
    page.getByRole('log', { name: 'Event log' }).locator('li'),
  ).toHaveCount(0);
});

test('moves a column through the API button', async ({ page }) => {
  await page.goto('/components/grid/GRID-A08-F08/');
  await page.getByRole('button', { name: "Move 'Name' to index 0" }).click();
  await expect(headers(page).nth(0)).toHaveText('Name');
  await expect(page.getByRole('log', { name: 'Event log' })).toContainText(
    'columnMoved name 1->0 source=api',
  );
  await page.getByLabel('Suppress column move').check();
  await page.getByRole('button', { name: "Move 'Name' to index 0" }).click();
  await expect(
    page.getByRole('log', { name: 'Event log' }).locator('li'),
  ).toHaveCount(1);
});
