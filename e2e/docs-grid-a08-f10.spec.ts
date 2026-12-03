import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('pinned columns stay fixed while the centre scrolls', async ({ page }) => {
  await page.goto('/components/grid/GRID-A08-F10/');
  const grid = page.getByRole('grid', { name: 'Positions' });
  const symbol = grid.getByRole('columnheader', { name: 'Symbol' });
  const actions = grid.getByRole('columnheader', { name: 'Actions' });
  const before = (await symbol.boundingBox())!.x;
  const actionsBefore = (await actions.boundingBox())!.x;
  await grid.evaluate((el) => {
    el.parentElement!.scrollLeft = 1500;
  });
  await expect
    .poll(
      async () =>
        (await grid
          .getByRole('columnheader', { name: 'Metric 1', exact: true })
          .boundingBox())!.x,
    )
    .toBeLessThan(before);
  expect((await symbol.boundingBox())!.x).toBeCloseTo(before, 0);
  expect((await actions.boundingBox())!.x).toBeCloseTo(actionsBefore, 0);
  await expect(symbol).toHaveCSS('box-shadow', /rgba/);
});

test('rows stay aligned across pinned and centre cells while scrolling vertically', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A08-F10/');
  await page.getByLabel('Rows').fill('60');
  const grid = page.getByRole('grid', { name: 'Positions' });
  await grid.evaluate((el) => {
    el.parentElement!.scrollTop = 400;
  });
  const row = grid.getByRole('row').nth(20);
  const tops = await row
    .getByRole('gridcell')
    .evaluateAll((cells) =>
      cells.map((c) => Math.round(c.getBoundingClientRect().top)),
    );
  expect(new Set(tops).size).toBe(1);
});

test('pinning through the dropdown updates regions, aria-colindex and the log', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A08-F10/');
  const grid = page.getByRole('grid', { name: 'Positions' });
  await page.getByLabel('Column').selectOption('metric-5');
  await page.getByLabel('Pin side').selectOption('left');
  await expect(
    grid.getByRole('columnheader', { name: 'Metric 5' }),
  ).toHaveAttribute('aria-colindex', '2');
  await expect(page.getByRole('log', { name: 'Event log' })).toContainText(
    'columnPinned metric-5 side=left source=api',
  );
  await page.getByLabel('Pin side').selectOption('none');
  await expect(
    grid.getByRole('columnheader', { name: 'Metric 5' }),
  ).toHaveAttribute('aria-colindex', '6');
});
