import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('creates the same grid in the page and in a worker', async ({ page }) => {
  await page.goto('/components/grid/GRID-A01-F01/');
  const status = page.getByRole('status', { name: 'Grid status' });
  await expect(status).toHaveText('50 rows');
  await page.getByRole('button', { name: 'Dispose instance' }).click();
  await expect(status).toHaveText('GridDisposedError');
  await page.getByLabel('Environment').selectOption('worker');
  await page.getByRole('button', { name: 'Create instance' }).click();
  await expect(status).toHaveText('50 rows');
  await expect(page.getByRole('grid', { name: 'People' })).toHaveAttribute(
    'aria-rowcount',
    '51',
  );
  await page.getByRole('button', { name: 'Dispose instance' }).click();
  await expect(status).toHaveText('GridDisposedError');
});

test('rejects duplicate columns and preserves the last good model', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A01-F02/');
  const editor = page.getByLabel('Column definitions (JSON)');
  const table = page.getByRole('grid', { name: 'People' });
  await expect(
    table.getByRole('columnheader', { name: 'Company' }),
  ).toBeVisible();
  await editor.fill(
    '[{"id":"Order","field":"id"},{"id":"Order","field":"id"}]',
  );
  await page.getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText(
    'columns[1].id: duplicate',
  );
  await expect(
    table.getByRole('columnheader', { name: 'Company' }),
  ).toBeVisible();
  await editor.fill('[{"id":"Age","field":"age"}]');
  await page.getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(table.getByRole('columnheader')).toHaveText('Age');
});

test('inspects state references and rejects direct mutation', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A01-F03/');
  const status = page.getByRole('status', { name: 'Snapshot changes' });
  const tree = page.getByRole('tree', { name: 'State references' });
  const columns = tree.getByRole('treeitem', { name: /columns/ });
  const original = await columns.textContent();
  await page.getByRole('button', { name: 'Sort by age' }).click();
  await expect(status).toHaveText('Version 1. Changed: query.');
  await expect(columns).toHaveText(original ?? '');
  await columns.focus();
  await columns.press('ArrowDown');
  await expect(tree.getByRole('treeitem', { name: /query/ })).toBeFocused();
  await page.getByRole('button', { name: 'Attempt direct mutation' }).click();
  await expect(status).toHaveText('TypeError');
});

test('updates subscribed widgets selectively and unsubscribes', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A01-F04/');
  const sort = page.getByRole('status', { name: 'Sort model' });
  const selection = page.getByRole('status', { name: 'Selection' });
  await page.getByRole('checkbox', { name: 'Select row 3' }).check();
  await expect(selection).toContainText('1 (2 updates)');
  await expect(sort).toContainText('none (1 updates)');
  await page.getByRole('button', { name: 'Sort by age' }).click();
  await expect(sort).toContainText('age asc (2 updates)');
  await page.getByRole('button', { name: 'Unsubscribe sort widget' }).click();
  await page.getByRole('button', { name: 'Sort by name' }).click();
  await expect(sort).toContainText('age asc (2 updates)');
});

test('recomputes only the row model stages affected by an input', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A01-F05/');
  const status = page.getByRole('status', { name: 'Recomputed stages' });
  await page.getByLabel('Page size').selectOption('10');
  await expect(status).toHaveText('Recomputed: paginate, visible');
  await page
    .getByRole('button', { name: 'Change unrelated column width' })
    .click();
  await expect(status).toHaveText('No stage recomputed');
  await page.getByLabel('Filter names').fill('ada');
  await expect(status).toHaveText(
    'Recomputed: filter, sort, group, flatten, paginate, visible',
  );
});

test('preserves selected row IDs through refresh and rejects a duplicate', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A01-F06/');
  const grid = page.getByRole('grid', { name: 'People' });
  const ids = page.getByRole('status', { name: 'Selected row IDs' });
  await expect(ids).toHaveText('Selected IDs: 1, 3');
  await expect(grid.locator('[role=row][aria-selected=true]')).toHaveCount(2);
  await page.getByRole('button', { name: 'Shuffle source order' }).click();
  await expect(ids).toHaveText('Selected IDs: 1, 3');
  await expect(grid.locator('[role=row][aria-selected=true]')).toHaveCount(2);
  await page.getByRole('button', { name: 'Inject duplicate ID' }).click();
  await expect(
    page.getByRole('status', { name: 'Identity result' }),
  ).toContainText('DuplicateRowIdError');
  await expect(grid).toHaveAttribute('aria-rowcount', '31');
});

test('logs typed events with once and abort semantics', async ({ page }) => {
  await page.goto('/components/grid/GRID-A01-F07/');
  const log = page.getByRole('log', { name: 'Grid event log' });
  await page.getByRole('checkbox', { name: 'Use once' }).check();
  const sort = page.getByRole('button', { name: 'Sort rows' });
  await sort.click();
  await sort.click();
  await expect(log.getByRole('listitem')).toHaveCount(1);
  await expect(log).toContainText('sortChanged');
  await page.getByRole('button', { name: 'Abort all listeners' }).click();
  await page.getByRole('button', { name: 'Toggle selection' }).click();
  await expect(log.getByRole('listitem')).toHaveCount(1);
});

test('reattaches a ready grid with its selection and rejects readiness after disposal', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A01-F08/');
  const result = page.getByRole('status', { name: 'Lifecycle result' });
  await page
    .getByRole('button', { name: 'Attach to container', exact: true })
    .click();
  await expect(result).toContainText('ready after measuring');
  await page.getByRole('button', { name: 'Select first row' }).click();
  await page.getByRole('button', { name: 'Detach', exact: true }).click();
  await expect(result).toHaveText('detached');
  await page
    .getByRole('button', { name: 'Re-attach to another container' })
    .click();
  const second = page.getByRole('group', { name: 'Second container' });
  await expect(second.getByRole('grid', { name: 'People' })).toBeVisible();
  await expect(second.locator('[role=row][aria-selected=true]')).toHaveCount(1);
  await expect(
    page.getByRole('button', { name: 'Select first row' }),
  ).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Dispose', exact: true }).click();
  await expect(result).toHaveText('GridDisposedError');
});

test('releases the actual tracked resources after 100 mount cycles', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A01-F09/');
  const counts = page.getByRole('status', { name: 'Tracked resources' });
  await expect(counts).toContainText('observers: 2');
  await page
    .getByRole('checkbox', { name: 'Attach misbehaving plugin' })
    .check();
  await expect(counts).toContainText('plugins: 1');
  await page
    .getByRole('button', { name: 'Mount and unmount 100 grids' })
    .click();
  await expect(counts).toHaveText(
    'listeners: 0, observers: 0, timers: 0, plugins: 0',
  );
  await expect(
    page.getByText(/released the forgotten resource from sample-plugin/),
  ).toBeVisible();
});

test('reports a missing capability and dispatches to a registered provider', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A01-F10/');
  const undo = page.getByRole('button', { name: 'Call undo' });
  await undo.click();
  await expect(page.getByRole('alert')).toContainText(
    'Install the WarGrid history plugin',
  );
  await page.getByRole('checkbox', { name: 'history', exact: true }).check();
  await undo.click();
  await expect(page.getByRole('status', { name: 'Undo result' })).toHaveText(
    'Undo calls: 1',
  );
  await page.getByRole('checkbox', { name: 'history', exact: true }).uncheck();
  await undo.click();
  await expect(page.getByRole('alert')).toContainText(
    'Install the WarGrid history plugin',
  );
});

test('keeps the same rows across renderers and a renderer swap', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A01-F11/');
  const table = page.getByRole('grid', { name: 'Table renderer' });
  await expect(table.getByRole('row')).toHaveCount(21);
  await page.getByRole('button', { name: 'Sort by price' }).click();
  const first = table.getByRole('gridcell').first();
  await expect(first).toHaveText('20');
  await first.focus();
  await first.press('ArrowRight');
  await expect(table.getByRole('gridcell').nth(1)).toBeFocused();
  await page.getByRole('button', { name: 'Swap DOM renderer' }).click();
  const list = page.getByRole('grid', { name: 'List renderer' });
  await expect(list.getByRole('gridcell').first()).toHaveText('20');
  await expect(page.locator('pre[aria-label="Text renderer"]')).toContainText(
    '20 | Product 20',
  );
});

test('commits a compound microtask update once and verifies replay', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A01-F12/');
  const commits = page.getByRole('status', { name: 'Commit meter' });
  await page
    .getByRole('button', { name: 'Apply filter, sort and page' })
    .click();
  await expect(commits).toHaveText('1 commits, 1 renders');
  await page.getByRole('button', { name: 'Replay last sequence' }).click();
  await expect(
    page.getByRole('status', { name: 'Replay hash result' }),
  ).toHaveText('Matching state hash: deb632dc');
  await page.getByLabel('Batch mode').selectOption('sync');
  await page
    .getByRole('button', { name: 'Apply filter, sort and page' })
    .click();
  await expect(commits).toHaveText('3 commits, 3 renders');
});

test('exports and replays local commands in their recorded batches', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A01-F13/');
  await page.getByRole('button', { name: 'Sort by price' }).click();
  await page.getByRole('button', { name: 'Toggle pen filter' }).click();
  await page.getByRole('button', { name: 'Export log JSON' }).click();
  await expect(page.locator('pre[aria-label="Exported JSON"]')).toContainText(
    '"schemaVersion": 1',
  );
  await page
    .getByRole('button', { name: 'Replay into a new instance' })
    .click();
  await expect(
    page.getByRole('status', { name: 'Replay result' }),
  ).toContainText('Matching state hash');
  await page.getByLabel('Maximum log batches').fill('1');
  await page.getByLabel('Maximum log batches').press('Tab');
  await expect(
    page.getByRole('log', { name: 'Recorded batches' }).getByRole('listitem'),
  ).toHaveCount(1);
});

test('switches data sources, pages on demand and offers retry on errors', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A01-F14/');
  const status = page.getByRole('status', { name: 'Data status' });
  await expect(status).toHaveText('Loaded 500 of 500 rows');
  await page.getByLabel('Data source').selectOption('async');
  await expect(status).toHaveText('Loaded 50 of 500 rows');
  await page.getByRole('button', { name: 'Load more' }).click();
  await expect(status).toHaveText('Loaded 100 of 500 rows');
  await page.getByLabel('Simulate errors').check();
  await page.getByRole('button', { name: 'Refresh' }).click();
  await expect(status).toContainText('Error: Server unavailable');
  await page.getByLabel('Simulate errors').uncheck();
  await page.getByRole('button', { name: 'Retry' }).click();
  await expect(status).toHaveText('Loaded 50 of 500 rows');
});

test('loads only unloaded windows from a remote source', async ({ page }) => {
  await page.goto('/components/grid/GRID-A04-F01/');
  const log = page.getByRole('log', { name: 'Request log' });
  const grid = page.getByRole('grid', { name: 'Orders' });
  await expect(
    grid.getByRole('gridcell', { name: 'Customer 1', exact: true }),
  ).toBeVisible();
  await expect(grid).toHaveAttribute('aria-busy', 'false');
  await expect(log.getByRole('listitem')).toHaveCount(1);
  await expect(log).toContainText('startIndex 0, endIndex 20');
  await page.getByRole('button', { name: 'Scroll down 10 rows' }).click();
  await expect(log.getByRole('listitem')).toHaveCount(2);
  await expect(log).toContainText('startIndex 20, endIndex 30');
  await page.getByRole('button', { name: 'Jump to index 50,000' }).click();
  await expect(log.getByRole('listitem')).toHaveCount(3);
  await expect(log).toContainText('startIndex 49990, endIndex 50020');
  await expect(
    grid.getByRole('gridcell', { name: 'Customer 50001', exact: true }),
  ).toBeVisible();
  await page.getByLabel('Dataset size').selectOption('1000');
  await expect(log.getByRole('listitem')).toHaveCount(1);
  await expect(log).toContainText('startIndex 0, endIndex 20');
});

test('sizes the scrollbar from a server total and lands near the midpoint', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A04-F02/');
  const status = page.getByRole('status', { name: 'Row count' });
  const grid = page.getByRole('grid', { name: 'Audit log' });
  const log = page.getByRole('log', { name: 'Request log' });
  await expect(status).toHaveText('Rows: 1,200,000');
  await expect(grid).toHaveAttribute('aria-rowcount', '1200001');
  await page.getByLabel('Scroll position (%)').fill('50');
  await expect(log).toContainText('startIndex 599985, endIndex 600015');
  await page.getByRole('button', { name: 'Server adds 500 rows' }).click();
  await expect(status).toHaveText('Rows: 1,200,500');
  await page.getByLabel('Count kind').selectOption('estimate');
  await expect(status).toContainText('Rows: ~1.1M');
  await page.getByLabel('Count kind').selectOption('unknown');
  await expect(status).toHaveText('Rows: unknown');
  await expect(grid).toHaveAttribute('aria-rowcount', '-1');
});

test('keeps the grid and the query descriptor JSON in sync', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A01-F15/');
  const status = page.getByRole('status', { name: 'Query result' });
  const editor = page.getByLabel('Query descriptor (JSON)');
  await expect(status).toHaveText('10 rows');
  await page.getByRole('button', { name: 'Sort by price' }).click();
  await expect(
    page.getByRole('columnheader', { name: /price/i }),
  ).toHaveAttribute('aria-sort', 'ascending');
  await expect(editor).toHaveValue(/"direction": "asc"/);
  await editor.fill(
    JSON.stringify({
      version: 1,
      sort: [],
      filter: { columnId: 'name', text: 'pen' },
    }),
  );
  await page.getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(status).toHaveText('2 rows');
  await editor.fill(
    JSON.stringify({
      version: 1,
      sort: [{ columnId: 'nope', direction: 'asc' }],
    }),
  );
  await page.getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('unknown column "nope"');
  await page.getByLabel('Evaluation').selectOption('server');
  await expect(
    page.getByRole('region', { name: 'Server request' }),
  ).toContainText('"text": "pen"');
  await page.getByRole('button', { name: 'Copy as URL' }).click();
  await expect(page.getByRole('status', { name: 'Query URL' })).toContainText(
    '?q=',
  );
});

test('shows busy placeholder rows that fill in place and honour reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/components/grid/GRID-A04-F03/');
  const grid = page.getByRole('grid', { name: 'Products' });
  await expect(grid.locator('[aria-busy="true"]')).toHaveCount(10);
  await expect(grid).toHaveAttribute('data-animated', 'false');
  await page
    .getByRole('checkbox', { name: 'Respect prefers-reduced-motion' })
    .uncheck();
  await expect(grid).toHaveAttribute('data-animated', 'true');
  await expect(
    grid.getByRole('gridcell', { name: 'Customer 1', exact: true }),
  ).toBeVisible({ timeout: 10000 });
  await expect(grid.locator('[aria-busy="true"]')).toHaveCount(0);
  await page.getByLabel('Placeholder style').selectOption('text');
  await expect(
    grid.getByRole('gridcell', { name: /Loading/ }).first(),
  ).toBeVisible();
});

test('resolves plugin order and rejects missing or required dependencies', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A01-F19/');
  const order = page.getByRole('list', { name: 'Resolved plugin order' });
  await expect(order.getByRole('listitem')).toHaveCount(2);
  const selection = page.getByRole('checkbox', {
    name: 'selection',
    exact: true,
  });
  const history = page.getByRole('checkbox', { name: 'history', exact: true });
  await selection.uncheck();
  await expect(order.getByRole('listitem')).toHaveCount(1);
  await history.click();
  await expect(page.getByRole('alert')).toContainText(
    'requires missing plugin',
  );
  await expect(history).not.toBeChecked();
  await selection.check();
  await history.check();
  await expect(order.getByRole('listitem')).toHaveCount(3);
  await selection.click();
  await expect(page.getByRole('alert')).toContainText('required by history');
  await expect(selection).toBeChecked();
  await page
    .getByRole('button', { name: "Register custom 'row-counter' plugin" })
    .click();
  await expect(page.getByRole('status', { name: 'Plugin footer' })).toHaveText(
    'Rows: 3',
  );
  await expect(order.getByRole('listitem')).toHaveCount(4);
});

test('grows an infinite feed until the end is detected and loads cursor blocks in order', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A04-F04/');
  const status = page.getByRole('status', { name: 'Data status' });
  const grid = page.getByRole('grid', { name: 'Activity feed' });
  await expect(status).toHaveText('Loaded 100 rows');
  await expect(grid).toHaveAttribute('aria-rowcount', '-1');
  for (let i = 0; i < 60; i++) {
    await page.getByRole('button', { name: 'Scroll to bottom' }).click();
    if (/All rows loaded/.test(await status.innerText())) break;
    await page.waitForTimeout(50);
  }
  await expect(status).toHaveText('All rows loaded: 2350');
  await expect(grid).toHaveAttribute('aria-rowcount', '2351');
  await expect(page.getByRole('status', { name: 'End events' })).toHaveText(
    'endOfDataReached fired 1 time',
  );
  await expect(page.getByRole('status', { name: 'Announcements' })).toHaveText(
    'All rows loaded',
  );
  await page.getByLabel('Pagination style').selectOption('cursor');
  const log = page.getByRole('log', { name: 'Request log' });
  await expect(status).toHaveText('Loaded 100 rows');
  await page.getByRole('button', { name: 'Jump to index 1,000' }).click();
  await expect(log.getByRole('listitem')).toHaveCount(11);
  await expect(log).toContainText(
    'startIndex 1000, endIndex 1100, cursor c1000',
  );
});
