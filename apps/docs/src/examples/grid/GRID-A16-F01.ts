import { createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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
  controls: [
    {
      name: 'group',
      label: 'Group by',
      type: 'select',
      default: 'region',
      options: [
        { value: 'region', label: 'Region' },
        { value: 'product', label: 'Product' },
        { value: 'status', label: 'Status' },
        { value: '', label: 'None' },
      ],
    },
    {
      name: 'counts',
      label: 'Show child count',
      type: 'checkbox',
      default: true,
    },
  ],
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
  render(target, values) {
    const doc = target.ownerDocument;
    const grid = doc.createElement('div');
    const api = createGrid({
      rows,
      columns,
      getRowId: (row) => row.id,
      grouping: {
        groupBy: values.group ? [String(values.group)] : [],
        showChildCount: Boolean(values.counts),
      },
    });
    const grouped = api.getGroupBy().length > 0;
    grid.setAttribute('role', grouped ? 'treegrid' : 'grid');
    grid.setAttribute('aria-label', 'Orders');
    grid.tabIndex = 0;
    function addRow(
      label: string,
      attributes: Readonly<Record<string, string>> = {},
    ) {
      const row = doc.createElement('div');
      row.setAttribute('role', 'row');
      for (const [key, value] of Object.entries(attributes))
        row.setAttribute(key, value);
      const cell = doc.createElement('div');
      cell.setAttribute('role', 'gridcell');
      cell.textContent = label;
      row.append(cell);
      grid.append(row);
    }
    if (grouped) {
      const groups = api.getGroupedRows();
      const showCount = api.getGroupingOptions().showChildCount;
      groups.forEach(({ key, childCount }, index) =>
        addRow(showCount ? `${String(key)} (${childCount})` : String(key), {
          'aria-level': '1',
          'aria-expanded': 'false',
          'aria-setsize': String(groups.length),
          'aria-posinset': String(index + 1),
        }),
      );
    } else {
      for (const row of api.getVisibleRows())
        addRow(
          `Order ${row.id} · ${row.region} · ${row.product} · ${row.status}`,
        );
    }
    if (!grid.childElementCount) grid.append(doc.createTextNode('No orders'));
    api.dispose();
    target.append(grid);
  },
} satisfies Example;
