import { mountGridDemo } from './_demo/index.js';
import {
  inferGridColumnType,
  inferGridColumnTypes,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, inferGridColumnType, inferGridColumnTypes } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const t = inferGridColumnTypes([{ qty: 3, active: true, since: '2024-05-01', note: 'x' }, { qty: '7', active: 'false', since: '2023-01-09', note: 5 }]);\n    const pairs: [string, string][] = [\n      ['qty', t.qty ?? ''],\n      ['active', t.active ?? ''],\n      ['since', t.since ?? ''],\n      ['note (mixed)', t.note ?? ''],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Column type inference\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F31',
  title: 'Column type inference',
  description:
    'Types come from a sample of values and mixed columns fall back to text.',
  expectedBehavior: 'Numbers, dates and booleans are detected.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'inferGridColumnType',
      description:
        'Infers a column type from a sample of values; mixed values fall back to string.',
    },
    {
      kind: 'Function',
      name: 'inferGridColumnTypes',
      description: 'Infers all column types of a row set.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const t = inferGridColumnTypes([
      { qty: 3, active: true, since: '2024-05-01', note: 'x' },
      { qty: '7', active: 'false', since: '2023-01-09', note: 5 },
    ]);
    const pairs: [string, string][] = [
      ['qty', t.qty ?? ''],
      ['active', t.active ?? ''],
      ['since', t.since ?? ''],
      ['note (mixed)', t.note ?? ''],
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
      label: 'Column type inference',
    });
    void demo;
  },
} satisfies Example;
