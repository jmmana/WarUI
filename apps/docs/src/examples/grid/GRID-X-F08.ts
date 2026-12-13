import { mountGridDemo } from './_demo/index.js';
import { transposeGridRows } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, transposeGridRows } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const t = transposeGridRows([{ name: 'Ada', age: 36, city: 'London' }, { name: 'Alan', age: 41, city: 'Wilmslow' }], 'name');\n    const pairs: [string, string][] = [\n      ['Columns', t.columns.map((c) => c.header).join(', ')],\n      ['Rows', t.rows.map((r) => String(r.field)).join(', ')],\n      ['Age row', JSON.stringify(t.rows[0])],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Transposed grid\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-X-F08',
  title: 'Transposed grid',
  description: 'Records become columns and fields become rows.',
  expectedBehavior: 'Each person is a column with one row per field.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'transposeGridRows',
      description:
        'Transposes records into columns: one column per record, one row per field.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const t = transposeGridRows(
      [
        { name: 'Ada', age: 36, city: 'London' },
        { name: 'Alan', age: 41, city: 'Wilmslow' },
      ],
      'name',
    );
    const pairs: [string, string][] = [
      ['Columns', t.columns.map((c) => c.header).join(', ')],
      ['Rows', t.rows.map((r) => String(r.field)).join(', ')],
      ['Age row', JSON.stringify(t.rows[0])],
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
      label: 'Transposed grid',
    });
    void demo;
  },
} satisfies Example;
