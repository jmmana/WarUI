import { createGrid, type GridApi } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const columns = [
  { id: 'region', field: 'region' },
  { id: 'product', field: 'product' },
  { id: 'status', field: 'status' },
] as const;
const rows = Array.from({ length: 500 }, (_, i) => ({
  id: String(i + 1),
  region: i % 2 ? 'West' : 'East',
  product: i % 3 ? 'Paper' : 'Ink',
  status: i % 4 ? 'Shipped' : 'Pending',
}));
const source = `const api = createGrid({
  rows: orders,
  columns: [{ id: 'region', field: 'region' }],
  grouping: { groupBy: ['region'], showChildCount: true },
});
console.log(api.getGroupedRows());`;

export default {
  featureId: 'GRID-A16-F01',
  title: 'Group orders by a column',
  description: 'Show collapsed groups and their order counts.',
  expectedBehavior:
    'Select a column to regroup the orders. Choose None to restore order rows in source order.',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'grouping.groupBy',
      description: 'Column ID to group by, or an empty array for flat rows.',
    },
    {
      kind: 'Property',
      name: 'columns[].groupable',
      description: 'Set false to exclude a column from grouping.',
    },
    {
      kind: 'Property',
      name: 'grouping.showChildCount',
      description: 'Whether the renderer displays the group size.',
    },
    {
      kind: 'Method',
      name: 'getGroupBy()',
      description: 'Returns the effective grouping selection.',
    },
    {
      kind: 'Method',
      name: 'getGroupedRows()',
      description: 'Returns the group keys, leaf rows and counts.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target) {
    let groupBy = 'region';
    let counts = true;
    let grouped = false;

    const columnsDef = [
      { id: 'order', field: 'order', header: 'Order', width: 120 },
      { id: 'region', field: 'region', header: 'Region', width: 140 },
      { id: 'product', field: 'product', header: 'Product', width: 140 },
      { id: 'status', field: 'status', header: 'Status', width: 140 },
    ];
    const build = (): GridApi<Record<string, unknown>> => {
      const api = createGrid({
        rows,
        columns,
        getRowId: (row) => row.id,
        grouping: {
          groupBy: groupBy ? [groupBy] : [],
          showChildCount: counts,
        },
      });
      grouped = api.getGroupBy().length > 0;
      if (grouped) {
        const groups = api.getGroupedRows();
        const showCount = api.getGroupingOptions().showChildCount;
        const display = createGrid<Record<string, unknown>>({
          batching: 'sync',
          getRowId: (row) => String(row.id),
          rows: groups.map(({ key, childCount }, index) => ({
            id: String(key),
            group: showCount ? `${String(key)} (${childCount})` : String(key),
            position: index + 1,
            size: groups.length,
          })),
          columns: [
            { id: 'group', field: 'group', header: 'Group', width: 260 },
          ],
        });
        api.dispose();
        return display;
      }
      const flat = api.getVisibleRows();
      api.dispose();
      return createGrid<Record<string, unknown>>({
        batching: 'sync',
        getRowId: (row) => String(row.id),
        defaultColDef: { sortable: true },
        rows: flat.map((row) => ({ ...row, order: `Order ${row.id}` })),
        columns: columnsDef,
      });
    };

    const demo = mountGridDemo<Record<string, unknown>>(target, {
      grid: build(),
      label: 'Orders',
      selection: 'single',
      editable: [],
      emptyText: 'No orders',
      renderCell(cell, row) {
        const line = cell.closest('[role=row]');
        if (!line) return false;
        if (grouped) {
          line.setAttribute('aria-level', '1');
          line.setAttribute('aria-expanded', 'false');
          line.setAttribute('aria-setsize', String(row.size));
          line.setAttribute('aria-posinset', String(row.position));
        } else
          for (const name of [
            'aria-level',
            'aria-expanded',
            'aria-setsize',
            'aria-posinset',
          ])
            line.removeAttribute(name);
        return false;
      },
    });
    const update = () => {
      const old = demo.grid;
      demo.setGrid(build());
      old.dispose();
      demo.view.gridElement.setAttribute('role', grouped ? 'treegrid' : 'grid');
    };
    demo.select(
      'Group by',
      [
        ['region', 'Region'],
        ['product', 'Product'],
        ['status', 'Status'],
        ['', 'None'],
      ],
      (value) => {
        groupBy = value;
        update();
      },
      groupBy,
    );
    demo.toggle('Show child count', counts, (on) => {
      counts = on;
      update();
    });
    update();
  },
} satisfies Example;
