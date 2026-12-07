import { createCellRefresher, createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Item {
  id: string;
  name: string;
  price: number;
}

const source = `const refresher = createCellRefresher({
  getValue: (rowId, columnId) => rows.get(rowId)[columnId],
  renderCell: ({ rowId, columnId, value }) => paint(rowId, columnId, value),
  redrawRow: (rowId) => rebuildRow(rowId),
});
row.price = 42; // mutated in place, the grid cannot see it
refresher.refreshCells({ rowIds: [row.id], columns: ['price'], force: false });
refresher.redrawRows({ rowIds: [row.id] }); // keeps focus on the same cell`;

export default {
  featureId: 'GRID-A03-F10',
  title: 'In-place mutation and manual refresh',
  description:
    'When code mutates row objects in place, refreshCells and redrawRows tell the grid what changed, with optional scoping and a force flag.',
  expectedBehavior:
    'With refresh off the displayed prices go stale. With refresh on, changed cells update. With force off only cells whose value differs are repainted. redrawRows recreates the row elements and keeps focus.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'refreshCells(params)',
      description: 'Repaints rendered cells whose value changed.',
    },
    {
      kind: 'Method',
      name: 'redrawRows(params)',
      description: 'Rebuilds row elements and keeps focus.',
    },
    {
      kind: 'Option',
      name: 'force',
      description: 'Repaints even when the value compares equal.',
    },
    {
      kind: 'Callback',
      name: 'onCellRefreshed',
      description: 'Fires for each repainted cell.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const rows: Item[] = [];
    for (let i = 1; i <= 50; i++)
      rows.push({ id: `r${i}`, name: `Item ${i}`, price: i });
    const byId = new Map(rows.map((row) => [row.id, row]));
    const api = createGrid<Item>({
      batching: 'sync',
      rows,
      columns: [
        { id: 'name', field: 'name', header: 'Name', width: 200 },
        { id: 'price', field: 'price', header: 'Price', width: 120 },
      ],
      getRowId: (row) => row.id,
    });
    const demo = mountGridDemo(target, {
      grid: api,
      label: 'Items',
      height: 300,
      selection: 'none',
      editable: [],
    });
    const status = demo.output('Refresh status', '', 'Refresh status');
    let refreshedCount = 0;
    let dirty = false;
    const record = () => {
      for (const item of rows)
        for (const columnId of ['name', 'price'] as const)
          refresher.cellRendered(item.id, columnId, item[columnId]);
    };
    const repaint = () => {
      demo.refresh();
      record();
    };
    const refresher = createCellRefresher({
      getValue: (rowId, columnId) =>
        byId.get(rowId)![columnId as 'name' | 'price'],
      renderCell: () => {
        dirty = true;
      },
      redrawRow: () => {
        dirty = true;
      },
      onCellRefreshed: () => {
        refreshedCount += 1;
      },
    });
    record();

    const auto = demo.toggle(
      'Call refreshCells after each mutation',
      false,
      () => undefined,
    );
    const force = demo.toggle('Force', false, () => undefined);
    const scope = demo.select(
      'Scope',
      ['all', 'price column', 'row 1'].map((name) => [name, name] as const),
      () => undefined,
    );
    const mutatePrices = () => {
      for (let i = 0; i < 5; i++) {
        const item = byId.get(`r${1 + Math.floor(Math.random() * 50)}`)!;
        item.price += 1;
      }
      byId.get('r1')!.price += 1;
      if (auto.checked) doRefresh();
    };
    const doRefresh = () => {
      const params =
        scope.value === 'price column'
          ? { columns: ['price'] }
          : scope.value === 'row 1'
            ? { rowIds: ['r1'] }
            : {};
      dirty = false;
      const done = refresher.refreshCells({ ...params, force: force.checked });
      if (dirty) repaint();
      status.value = `Refreshed ${done.length} cells (${refreshedCount} total)`;
    };
    const redrawRows = () => {
      refresher.redrawRows();
      repaint();
      status.value = 'Rows redrawn';
    };
    demo.button('Mutate prices now', mutatePrices);
    const redraw = demo.button('redrawRows', redrawRows);
    redraw.title = 'Or press r on a focused cell, which keeps focus';
    demo.view.gridElement.addEventListener('keydown', (event) => {
      if (event.key === 'r') redrawRows();
    });
    const timer = setInterval(mutatePrices, 1000);
    new MutationObserver(() => {
      if (!doc.contains(target)) clearInterval(timer);
    }).observe(doc, { childList: true, subtree: true });
  },
} satisfies Example;
