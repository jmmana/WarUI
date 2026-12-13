import { mountGridDemo } from './_demo/index.js';
import { cumulativeColumn } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, cumulativeColumn } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const rows = [\n      { g: 'a', t: 2, v: 20 },\n      { g: 'a', t: 1, v: 10 },\n      { g: 'b', t: 1, v: 5 },\n      { g: 'a', t: 3, v: 30 },\n    ];\n    const totals = cumulativeColumn(rows, { fn: 'sum', field: 'v', partitionBy: 'g', orderBy: 't' });\n    const pairs: [string, string][] = rows.map((r, i): [string, string] => [`${r.g} t=${r.t} v=${r.v}`, `running total ${totals[i]}`]);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Running totals per partition\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A13-F32',
  title: 'Running totals per partition',
  description:
    'Cumulative values follow the chosen order inside each partition and do not change when the display is sorted.',
  expectedBehavior:
    'Group a accumulates 10, 30, 60 by time whatever the row display order.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'cumulativeColumn',
      description:
        'Running total (or count, max) per partition in the chosen order; display sorting never changes it.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { g: 'a', t: 2, v: 20 },
      { g: 'a', t: 1, v: 10 },
      { g: 'b', t: 1, v: 5 },
      { g: 'a', t: 3, v: 30 },
    ];
    const totals = cumulativeColumn(rows, {
      fn: 'sum',
      field: 'v',
      partitionBy: 'g',
      orderBy: 't',
    });
    const pairs: [string, string][] = rows.map((r, i): [string, string] => [
      `${r.g} t=${r.t} v=${r.v}`,
      `running total ${totals[i]}`,
    ]);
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
      label: 'Running totals per partition',
    });
    void demo;
  },
} satisfies Example;
