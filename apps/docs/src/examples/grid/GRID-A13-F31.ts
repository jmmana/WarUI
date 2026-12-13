import { mountGridDemo } from './_demo/index.js';
import { rollingWindow, affectedWindowRows } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, rollingWindow, affectedWindowRows } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const rows = [\n      { g: 'a', t: 1, v: 10 },\n      { g: 'a', t: 2, v: 20 },\n      { g: 'b', t: 1, v: 5 },\n      { g: 'a', t: 3, v: 30 },\n    ];\n    const sums = rollingWindow(rows, { fn: 'sum', field: 'v', window: 2, partitionBy: 'g', orderBy: 't' });\n    const pairs: [string, string][] = [\n      ...rows.map((r, i): [string, string] => [`${r.g} t=${r.t} v=${r.v}`, `window sum ${sums[i]}`]),\n      ['Rows to recompute after editing position 1', affectedWindowRows(1, 2, 3).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Rolling window columns\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A13-F31',
  title: 'Rolling window columns',
  description:
    'A window column aggregates the current and previous rows per partition in a chosen order.',
  expectedBehavior:
    'The two-row sum restarts for each group and an edit only affects the following window rows.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'rollingWindow',
      description:
        'Rolling window aggregate over previous rows within each partition, in the given order.',
    },
    {
      kind: 'Function',
      name: 'affectedWindowRows',
      description:
        'Indexes whose window includes the changed row, so only they recompute.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { g: 'a', t: 1, v: 10 },
      { g: 'a', t: 2, v: 20 },
      { g: 'b', t: 1, v: 5 },
      { g: 'a', t: 3, v: 30 },
    ];
    const sums = rollingWindow(rows, {
      fn: 'sum',
      field: 'v',
      window: 2,
      partitionBy: 'g',
      orderBy: 't',
    });
    const pairs: [string, string][] = [
      ...rows.map((r, i): [string, string] => [
        `${r.g} t=${r.t} v=${r.v}`,
        `window sum ${sums[i]}`,
      ]),
      [
        'Rows to recompute after editing position 1',
        affectedWindowRows(1, 2, 3).join(', '),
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
      label: 'Rolling window columns',
    });
    void demo;
  },
} satisfies Example;
