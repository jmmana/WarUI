import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test.beforeEach(async ({ page }) => {
  await page.goto('/components/grid/GRID-A02-F11/');
});

test('renders the OnPush demo with CD cycle counter', async ({ page }) => {
  await expect(page.getByRole('status', { name: 'CD cycles' })).toHaveText(
    'CD cycles: 0',
  );
  await expect(page.getByRole('grid', { name: 'Data grid' })).toBeVisible();
});

test('clicking a cell fires both cellClick and selectionChange outputs', async ({
  page,
}) => {
  const counter = page.getByRole('status', { name: 'CD cycles' });
  await expect(counter).toHaveText('CD cycles: 0');

  const grid = page.getByRole('grid', { name: 'Data grid' });
  await grid.getByRole('gridcell').first().click();

  // A single click fires war-cell-click AND war-selection-change → 2 cycles.
  await expect(counter).toHaveText('CD cycles: 2');
  await expect(page.getByRole('log', { name: 'Event log' })).toContainText(
    '+1 cycle',
  );
});

test('scroll event does not increment the CD counter', async ({ page }) => {
  await page
    .getByRole('button', { name: 'Scroll grid (zone-safe)' })
    .click();
  await expect(page.getByRole('status', { name: 'CD cycles' })).toHaveText(
    'CD cycles: 0',
  );
  await expect(page.getByRole('log', { name: 'Event log' })).toContainText(
    '0 CD cycles added',
  );
});

test('changing rowData via signal does not add extra CD cycles', async ({
  page,
}) => {
  const counter = page.getByRole('status', { name: 'CD cycles' });
  await page.getByRole('button', { name: 'Change rowData (signal)' }).click();
  // No CD cycles added by the data change itself
  await expect(counter).toHaveText('CD cycles: 0');
  await expect(page.getByRole('log', { name: 'Event log' })).toContainText(
    'rowData updated',
  );
});

test('multiple cell clicks accumulate cycle count', async ({ page }) => {
  const counter = page.getByRole('status', { name: 'CD cycles' });
  const grid = page.getByRole('grid', { name: 'Data grid' });
  await grid.getByRole('gridcell').first().click();
  // Each click = cellClick + selectionChange = 2 cycles each; two clicks = 4.
  const after1 = await counter.textContent();
  expect(Number(after1?.match(/\d+/)?.[0])).toBeGreaterThanOrEqual(1);
  await grid.getByRole('gridcell').nth(5).click();
  const after2 = await counter.textContent();
  expect(Number(after2?.match(/\d+/)?.[0])).toBeGreaterThan(
    Number(after1?.match(/\d+/)?.[0]),
  );
});

test('the event log is accessible', async ({ page }) => {
  const grid = page.getByRole('grid', { name: 'Data grid' });
  await grid.getByRole('gridcell').first().click();
  // After a click the log has at least one item and becomes visible.
  await expect(
    page.getByRole('log', { name: 'Event log' }).getByRole('listitem').first(),
  ).toBeVisible();
  await expect(page.getByRole('log', { name: 'Event log' })).toContainText(
    'cellClick',
  );
});
