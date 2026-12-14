import { mountGridDemo } from './_demo/index.js';
import { gridGetAggregationValue } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridGetAggregationValue } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst rows = [{ a: 1, b: 10 }, { a: 3, b: 20 }, { a: 5, b: 30 }];\nconst selected = rows.slice(1);\nconst range = (v: readonly number[]) => Math.max(...v) - Math.min(...v);\n    const pairs: [string, string][] = [\n      ['All rows sum(a), avg(b)', JSON.stringify(gridGetAggregationValue({ rows, columns: ['a', 'b'], fns: { a: 'sum', b: 'avg' } }))],\n      ['Selected rows', JSON.stringify(gridGetAggregationValue({ rows: selected, columns: ['a', 'b'], fns: { a: 'sum', b: 'avg' } }))],\n      ['Custom range(b)', JSON.stringify(gridGetAggregationValue({ rows, columns: ['b'], fns: { b: range } }))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Aggregate any row subset on demand\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A16-F49',
  title: 'Aggregate any row subset on demand',
  description:
    'A function aggregates any subset of rows without grouping, with built-in and custom aggregators.',
  expectedBehavior:
    'Selected rows give the same results as the grid aggregation would.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridGetAggregationValue',
      description:
        'Aggregates any row subset on demand; works without grouping and supports built-in and custom aggregators.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { a: 1, b: 10 },
      { a: 3, b: 20 },
      { a: 5, b: 30 },
    ];
    const selected = rows.slice(1);
    const range = (v: readonly number[]) => Math.max(...v) - Math.min(...v);
    const pairs: [string, string][] = [
      [
        'All rows sum(a), avg(b)',
        JSON.stringify(
          gridGetAggregationValue({
            rows,
            columns: ['a', 'b'],
            fns: { a: 'sum', b: 'avg' },
          }),
        ),
      ],
      [
        'Selected rows',
        JSON.stringify(
          gridGetAggregationValue({
            rows: selected,
            columns: ['a', 'b'],
            fns: { a: 'sum', b: 'avg' },
          }),
        ),
      ],
      [
        'Custom range(b)',
        JSON.stringify(
          gridGetAggregationValue({ rows, columns: ['b'], fns: { b: range } }),
        ),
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
      label: 'Aggregate any row subset on demand',
    });
    void demo;
  },
} satisfies Example;
