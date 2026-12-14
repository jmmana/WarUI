import { mountGridDemo } from './_demo/index.js';
import {
  gridSortPivotNodes,
  gridPivotSourceFilter,
  gridPivotValueFilter,
  gridExportPivotSort,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridSortPivotNodes, gridPivotSourceFilter, gridPivotValueFilter, gridExportPivotSort } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst tree = [\n  { key: 'North', value: 5, type: 'data' as const, children: [{ key: 'Lima', value: 1, type: 'data' as const, children: [] }, { key: 'Cusco', value: 4, type: 'data' as const, children: [] }] },\n  { key: 'South', value: 9, type: 'data' as const, children: [] },\n  { key: 'Total', value: 14, type: 'total' as const, children: [] },\n];\nconst sorted = gridSortPivotNodes(tree, { by: 'value', direction: 'desc' });\nconst filtered = gridPivotValueFilter(tree, 0, (v) => v > 6);\n    const pairs: [string, string][] = [\n      ['Sorted by value desc', sorted.map((n) => n.key).join(', ')],\n      ['North children sorted', sorted[1]?.children.map((n) => n.key).join(', ') ?? ''],\n      ['Value filter > 6 at level 0', filtered.map((n) => n.key).join(', ')],\n      ['Exported sort state', gridExportPivotSort({ by: 'value', direction: 'desc' })],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Sorting and Filtering in Pivot Mode\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F08',
  title: 'Sorting and Filtering in Pivot Mode',
  description:
    'Sorting orders siblings only, value filters apply after aggregation and totals never move among data rows.',
  expectedBehavior:
    'Sorting by value keeps children under their parent and the total row last.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridSortPivotNodes',
      description:
        'Sorting orders siblings only, keeps the hierarchy and never moves total rows among data rows.',
    },
    {
      kind: 'Function',
      name: 'gridPivotSourceFilter',
      description: 'Source filter applies to leaf rows before aggregation.',
    },
    {
      kind: 'Function',
      name: 'gridPivotValueFilter',
      description:
        'Value filter applies after aggregation at the configured level (depth 0 = top).',
    },
    {
      kind: 'Function',
      name: 'gridExportPivotSort',
      description: 'Sort state is part of the pivot state export.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const tree = [
      {
        key: 'North',
        value: 5,
        type: 'data' as const,
        children: [
          { key: 'Lima', value: 1, type: 'data' as const, children: [] },
          { key: 'Cusco', value: 4, type: 'data' as const, children: [] },
        ],
      },
      { key: 'South', value: 9, type: 'data' as const, children: [] },
      { key: 'Total', value: 14, type: 'total' as const, children: [] },
    ];
    const sorted = gridSortPivotNodes(tree, { by: 'value', direction: 'desc' });
    const filtered = gridPivotValueFilter(tree, 0, (v) => v > 6);
    const pairs: [string, string][] = [
      ['Sorted by value desc', sorted.map((n) => n.key).join(', ')],
      [
        'North children sorted',
        sorted[1]?.children.map((n) => n.key).join(', ') ?? '',
      ],
      ['Value filter > 6 at level 0', filtered.map((n) => n.key).join(', ')],
      [
        'Exported sort state',
        gridExportPivotSort({ by: 'value', direction: 'desc' }),
      ],
    ];
    const tableRows: Row[] = pairs.map(([input, result], i) => ({
      id: String(i + 1),
      input,
      result,
    }));
    const demo = mountGridDemo<Row>(target, {
      data: tableRows,
      columns: [
        { id: 'input', field: 'input', header: 'Case', width: 260 },
        { id: 'result', field: 'result', header: 'Outcome', width: 340 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Sorting and Filtering in Pivot Mode',
    });
    void demo;
  },
} satisfies Example;
