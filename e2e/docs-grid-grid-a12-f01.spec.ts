import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('selects a normalized range by dragging and honours the enabled toggle', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A12-F01/');
  const readout = page.getByRole('status', { name: 'Range readout' });
  const ends = page.getByRole('status', { name: 'Range end events' });
  const cell = (name: string) =>
    page.getByRole('gridcell', { name, exact: true });
  const center = async (name: string) => {
    const box = await cell(name).boundingBox();
    if (!box) throw new Error('cell not visible');
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  };
  const drag = async (from: string, to: string) => {
    const a = await center(from);
    const b = await center(to);
    await page.mouse.move(a.x, a.y);
    await page.mouse.down();
    await page.mouse.move(b.x, b.y, { steps: 5 });
    await page.mouse.up();
  };
  await expect(readout).toHaveText('[]');
  await drag('4-3', '2-1');
  await expect(readout).toHaveText(
    '[{"startRow":1,"endRow":3,"startColumn":0,"endColumn":2}]',
  );
  await expect(ends).toHaveText('rangeChangeEnd fired 1 time');
  await expect(cell('3-2')).toHaveAttribute('aria-selected', 'true');
  await expect(cell('5-2')).toHaveAttribute('aria-selected', 'false');
  await cell('1-1').click();
  await expect(readout).toHaveText(
    '[{"startRow":0,"endRow":0,"startColumn":0,"endColumn":0}]',
  );
  await page
    .getByRole('checkbox', { name: 'Enable range selection' })
    .uncheck();
  await expect(readout).toHaveText('[]');
  await drag('2-1', '4-3');
  await expect(readout).toHaveText('[]');
});
