import { createRowSorter, sortGroupedRows } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountSortDemo, sortSamples, sortColumns } from './_demo/sort-demo.js';

const source =
  "const sorter = createRowSorter<(typeof sortSamples)[number]>((row, id) => row[id as 'id']);\nlet mode = 'total';\nconst { grid, demo } = mountSortDemo(target, sortSamples, sortColumns, {}, {\n  getRows: (g) =>\n    sortGroupedRows(sortSamples, (row) => row.priority, {\n      sortLeaves: (rows) => sorter(rows, g.getSortModel()),\n      ...(mode === 'total'\n        ? { aggregate: (rows) => rows.reduce((sum, r) => sum + (r.amount || 0), 0), direction: 'desc' as const }\n        : {}),\n    }).flatMap((group) => group.rows),\n});\ngrid.setSort([{ columnId: 'amount', direction: 'asc' }]);\ndemo.select('Group order', [['total', 'By total amount'], ['key', 'By name']], (value) => {\n  mode = value;\n  demo.refresh();\n});";

export default {
  featureId: 'GRID-A09-F17',
  title: 'Sorting Grouped Rows',
  description:
    'When rows are grouped, sorting a column orders the leaf rows inside each group. Groups themselves can be ordered by their key or by an aggregate value, such as total revenue. Group order and leaf order are configured independently.',
  expectedBehavior:
    'Rows stay inside their priority group; groups order by total amount or by name.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'sortGroupedRows',
      description: 'Orders groups by key or aggregate and sorts the leaves.',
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
    const sorter = createRowSorter<(typeof sortSamples)[number]>(
      (row, id) => row[id as 'id'],
    );
    let mode = 'total';
    const { grid, demo } = mountSortDemo(
      target,
      sortSamples,
      sortColumns,
      {},
      {
        getRows: (g) =>
          sortGroupedRows(sortSamples, (row) => row.priority, {
            sortLeaves: (rows) => sorter(rows, g.getSortModel()),
            ...(mode === 'total'
              ? {
                  aggregate: (rows) =>
                    rows.reduce((sum, r) => sum + (r.amount || 0), 0),
                  direction: 'desc' as const,
                }
              : {}),
          }).flatMap((group) => group.rows),
      },
    );
    grid.setSort([{ columnId: 'amount', direction: 'asc' }]);
    demo.select(
      'Group order',
      [
        ['total', 'By total amount'],
        ['key', 'By name'],
      ],
      (value) => {
        mode = value;
        demo.refresh();
      },
    );
  },
} satisfies Example;
