import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('drags the fill handle to copy a value and skips the locked column', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A12-F15/');
  const status = page.getByRole('status', { name: 'Fill result' });
  const grid = page.getByRole('grid', { name: 'Fill grid' });
  const first = (row: number) =>
    grid.getByRole('row').nth(row).getByRole('gridcell').first();
  const drag = async (toRow: number) => {
    const box = await page.locator('[data-fill-handle]').boundingBox();
    const target = await first(toRow).boundingBox();
    if (!box || !target) throw new Error('not visible');
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + 2, target.y + target.height / 2, {
      steps: 6,
    });
    await page.mouse.up();
  };
  await expect(first(1)).toHaveText('v1-1');
  await drag(4);
  await expect(status).toHaveText('Filled 3 cells, skipped 0');
  await expect(first(4)).toHaveText('v1-1');
  await expect(first(5)).toHaveText('v5-1');
  await page.getByLabel('fillHandle.enabled').uncheck();
  await expect(page.locator('[data-fill-handle]')).toHaveCount(0);
});
