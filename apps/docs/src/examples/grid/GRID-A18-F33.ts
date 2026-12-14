import { mountGridDemo } from './_demo/index.js';
import { gridSortPivotColumns } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridSortPivotColumns } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst cols = [\n  { key: '2022', total: false, grandTotals: { sales: 5 } },\n  { key: '2023', total: false, grandTotals: { sales: -9 } },\n  { key: 'Total', total: true, grandTotals: { sales: -4 } },\n  { key: '2024', total: false, grandTotals: { sales: 7 } },\n];\n    const pairs: [string, string][] = [\n      ['Original', cols.map((c) => c.key).join(', ')],\n      ['By sales desc', gridSortPivotColumns(cols, { by: 'sales', direction: 'desc' }).map((c) => c.key).join(', ')],\n      ['By sales asc', gridSortPivotColumns(cols, { by: 'sales', direction: 'asc' }).map((c) => c.key).join(', ')],\n      ['Absolute desc', gridSortPivotColumns(cols, { by: 'sales', direction: 'desc', absolute: true }).map((c) => c.key).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Sort pivot columns by aggregate value\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F33',
  title: 'Sort pivot columns by aggregate value',
  description:
    "Pivot columns are ordered by a measure's grand total, optionally by magnitude, while total columns keep their place.",
  expectedBehavior:
    'The Total column stays third and the absolute option puts the large negative first.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridSortPivotColumns',
      description:
        'Orders pivot columns by the selected measures grand totals; total columns keep their position.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const cols = [
      { key: '2022', total: false, grandTotals: { sales: 5 } },
      { key: '2023', total: false, grandTotals: { sales: -9 } },
      { key: 'Total', total: true, grandTotals: { sales: -4 } },
      { key: '2024', total: false, grandTotals: { sales: 7 } },
    ];
    const pairs: [string, string][] = [
      ['Original', cols.map((c) => c.key).join(', ')],
      [
        'By sales desc',
        gridSortPivotColumns(cols, { by: 'sales', direction: 'desc' })
          .map((c) => c.key)
          .join(', '),
      ],
      [
        'By sales asc',
        gridSortPivotColumns(cols, { by: 'sales', direction: 'asc' })
          .map((c) => c.key)
          .join(', '),
      ],
      [
        'Absolute desc',
        gridSortPivotColumns(cols, {
          by: 'sales',
          direction: 'desc',
          absolute: true,
        })
          .map((c) => c.key)
          .join(', '),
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
      label: 'Sort pivot columns by aggregate value',
    });
    void demo;
  },
} satisfies Example;
