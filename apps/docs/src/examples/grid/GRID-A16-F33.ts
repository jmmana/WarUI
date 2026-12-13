import { mountGridDemo } from './_demo/index.js';
import { gridGetAggregates } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridGetAggregates } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst rows = [{ x: 1 }, { x: 2 }, { x: 6 }];\nconst aggs = [\n  { id: 'sum', fn: 'sum' as const, label: 'Total' },\n  { id: 'avg', fn: 'avg' as const, label: 'Average', format: (n: number) => n.toFixed(2) },\n  { id: 'max', fn: 'max' as const, label: 'Max' },\n];\nconst all = gridGetAggregates(rows, 'x', aggs);\nconst filtered = gridGetAggregates(rows.filter((r) => r.x > 1), 'x', aggs);\n    const pairs: [string, string][] = [\n      ['All rows', Object.values(all).map((a) => a.text).join(' | ')],\n      ['Filtered (x > 1)', Object.values(filtered).map((a) => a.text).join(' | ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Multiple summaries per column\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A16-F33',
  title: 'Multiple summaries per column',
  description:
    'Several summaries are computed per column and returned as one object keyed by id.',
  expectedBehavior:
    'Each summary shows its label and format; filtering updates them.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridGetAggregates',
      description:
        'Returns all summaries of a column as one object keyed by summary id.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [{ x: 1 }, { x: 2 }, { x: 6 }];
    const aggs = [
      { id: 'sum', fn: 'sum' as const, label: 'Total' },
      {
        id: 'avg',
        fn: 'avg' as const,
        label: 'Average',
        format: (n: number) => n.toFixed(2),
      },
      { id: 'max', fn: 'max' as const, label: 'Max' },
    ];
    const all = gridGetAggregates(rows, 'x', aggs);
    const filtered = gridGetAggregates(
      rows.filter((r) => r.x > 1),
      'x',
      aggs,
    );
    const pairs: [string, string][] = [
      [
        'All rows',
        Object.values(all)
          .map((a) => a.text)
          .join(' | '),
      ],
      [
        'Filtered (x > 1)',
        Object.values(filtered)
          .map((a) => a.text)
          .join(' | '),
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
      label: 'Multiple summaries per column',
    });
    void demo;
  },
} satisfies Example;
