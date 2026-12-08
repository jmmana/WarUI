import type { Example } from '../../lib/examples.js';
import { createCellSpans } from '@warlockcode/warui-core';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source =
  "import { createCellSpans } from '@warlockcode/warui-core';\nimport { createPeopleGrid, mountGridDemo } from './_demo/index.js';\n\n    const rows = Array.from({ length: 90 }, (_, i) => ({\n      id: i,\n      order: 1000 + Math.floor(i / 3),\n      customer: ['Northwind', 'Contoso', 'Fabrikam'][Math.floor(i / 6) % 3]!,\n      item: `Line ${i + 1}`,\n    }));\n    const grid = createPeopleGrid(0, {\n      rows: rows as never,\n      columns: [\n        { id: 'order', field: 'order' as never, header: 'Order #', width: 130, sortable: true },\n        { id: 'customer', field: 'customer' as never, header: 'Customer', width: 180, sortable: true },\n        { id: 'item', field: 'item' as never, header: 'Item', width: 180, sortable: true },\n      ],\n    });\n    const spans = createCellSpans<(typeof rows)[number]>({\n      getColumns: () => merged,\n      getRows: () => grid.getVisibleRows() as never,\n    });\n    const merged = [\n      { id: 'order', mergeIdentical: true },\n      { id: 'customer', mergeIdentical: true },\n      { id: 'item' },\n    ];\n    mountGridDemo(target, { grid, label: 'Order lines', cellSpan: (row, col) => spans.get(row, col) });";

export default {
  featureId: 'GRID-A07-F25',
  title: 'Row spanning and merging of identical values',
  description:
    '`rowSpan` lets a cell span multiple rows. An automatic `mergeIdentical` mode merges consecutive equal values within a column. The feature behaves correctly with sorting, filtering and row virtualization, and keeps the merged value visible when it is partially scrolled out.',
  expectedBehavior:
    'Equal consecutive Order and Customer values merge into one tall cell. Sorting recomputes the merges.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'rowSpan',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'mergeIdentical',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'mergeComparator',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'RowSpanParams',
      description: 'Specified surface; shown here with the headless kit.',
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
    const rows = Array.from({ length: 90 }, (_, i) => ({
      id: i,
      order: 1000 + Math.floor(i / 3),
      customer: ['Northwind', 'Contoso', 'Fabrikam'][Math.floor(i / 6) % 3]!,
      item: `Line ${i + 1}`,
    }));
    const grid = createPeopleGrid(0, {
      rows: rows as never,
      columns: [
        {
          id: 'order',
          field: 'order' as never,
          header: 'Order #',
          width: 130,
          sortable: true,
        },
        {
          id: 'customer',
          field: 'customer' as never,
          header: 'Customer',
          width: 180,
          sortable: true,
        },
        {
          id: 'item',
          field: 'item' as never,
          header: 'Item',
          width: 180,
          sortable: true,
        },
      ],
    });
    const spans = createCellSpans<(typeof rows)[number]>({
      getColumns: () => merged,
      getRows: () => grid.getVisibleRows() as never,
    });
    const merged = [
      { id: 'order', mergeIdentical: true },
      { id: 'customer', mergeIdentical: true },
      { id: 'item' },
    ];
    mountGridDemo(target, {
      grid,
      label: 'Order lines',
      cellSpan: (row, col) => spans.get(row, col),
    });
  },
} satisfies Example;
