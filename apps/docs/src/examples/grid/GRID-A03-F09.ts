import {
  createGrid,
  createImmutableData,
  type ColumnDef,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Item {
  id: number;
  name: string;
  qty: number;
}

const source = `const data = createImmutableData(grid, {
  getRowId: (row) => row.id,
  onRowDataUpdated: ({ updated, unchanged }) => render(updated),
});
store = store.map((r) => (r.id === 5 ? { ...r, qty: r.qty + 1 } : r));
data.setRowData(store);`;

const initial = (): Item[] =>
  Array.from({ length: 200 }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    qty: 0,
  }));

export default {
  featureId: 'GRID-A03-F09',
  title: 'Immutable data replacement',
  description:
    'Replace the row array on every change. The grid detects changed rows by reference and refreshes only those.',
  expectedBehavior:
    'Updating one row re-renders only that row. Replacing the array with identical copies re-renders nothing. Without getRowId the whole set re-binds and scroll resets.',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createImmutableData',
      description: 'Reconciles replacement arrays by reference.',
    },
    {
      kind: 'Option',
      name: 'getRowId',
      description: 'Enables id-based reconciliation and scroll preservation.',
    },
    {
      kind: 'Callback',
      name: 'onRowDataUpdated',
      description: 'Reports added, updated, removed and unchanged rows.',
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
    let store = initial();
    let useId = true;
    let showCounts = true;
    const counts = new Map<string, { ref: Item; count: number }>();
    let rendered = 0;
    const keyOf = (row: Item) =>
      useId ? String(row.id) : String(store.indexOf(row));
    const columns: ColumnDef<Item>[] = [
      { id: 'name', field: 'name', header: 'Name', width: 160 },
      { id: 'qty', field: 'qty', header: 'Qty', width: 90 },
      {
        id: 'renders',
        header: 'Renders',
        width: 110,
        valueGetter: (row) =>
          showCounts ? (counts.get(keyOf(row))?.count ?? 1) : '-',
      },
    ];
    const make = () =>
      createGrid<Item>({
        batching: 'sync',
        rows: store,
        columns,
        defaultColDef: { sortable: true },
        ...(useId && { getRowId: (r: Item) => r.id }),
      });
    let grid = make();
    let data = createImmutableData(grid, {});
    const demo = mountGridDemo(target, {
      grid,
      label: 'Items',
      height: 240,
      selection: 'none',
      editable: [],
      rowId: (row, index) => (useId ? String(row.id) : String(index)),
    });
    const report = demo.output('Render report', '', 'Render report');
    const live = demo.output('Focus announcement', '', 'Focus');
    live.setAttribute('aria-live', 'polite');
    let announce = '';

    // Bookkeeping: a row counts as re-rendered when its reference changed (or ids are off).
    const track = () => {
      rendered = 0;
      grid.getVisibleRows().forEach((row, i) => {
        const key = useId ? String(row.id) : String(i);
        const old = counts.get(key);
        if (useId && old && old.ref === row) return;
        rendered++;
        counts.set(key, { ref: row, count: (old?.count ?? 0) + 1 });
      });
      report.value = `Rows re-rendered: ${rendered}`;
      live.value = announce;
      demo.refresh();
    };
    const build = () => {
      grid.dispose();
      store = initial();
      counts.clear();
      grid = make();
      data = createImmutableData(grid, {
        ...(useId && { getRowId: (r: Item) => r.id }),
        onRowDataUpdated: (e) => {
          announce = e.focusMoved
            ? `Focus moved to row ${e.focusMoved.to}`
            : '';
        },
      });
      demo.setGrid(grid);
      track();
    };
    const apply = (next: Item[]) => {
      store = next;
      data.setRowData(next);
      track();
    };

    demo.button('Update 1 row immutably', () =>
      apply(store.map((r, i) => (i === 49 ? { ...r, qty: r.qty + 1 } : r))),
    );
    demo.button('Replace the whole array with identical copies', () =>
      apply([...store]),
    );
    demo.toggle('Use getRowId', true, (v) => {
      useId = v;
      build();
    });
    demo.toggle('Show render counter', true, (v) => {
      showCounts = v;
      demo.refresh();
    });
    build();
  },
} satisfies Example;
