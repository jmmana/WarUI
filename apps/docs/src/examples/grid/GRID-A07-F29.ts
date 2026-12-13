import { mountGridDemo } from './_demo/index.js';
import { deriveGridColumns } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, deriveGridColumns } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const cols = deriveGridColumns([{ id: 1, firstName: 'Ada', address: { city: 'London' } }], { id: { header: '#' } });\n    const pairs: [string, string][] = [\n      ['Fields', cols.map((c) => c.field).join(', ')],\n      ['Headers', cols.map((c) => c.header).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Data-derived columns\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F29',
  title: 'Data-derived columns',
  description: 'Columns derive from sample rows, flattening nested objects.',
  expectedBehavior:
    'Nested fields become dotted columns with readable headers.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'deriveGridColumns',
      description:
        'Derives column definitions from sample rows, including nested fields, with overrides.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const cols = deriveGridColumns(
      [{ id: 1, firstName: 'Ada', address: { city: 'London' } }],
      { id: { header: '#' } },
    );
    const pairs: [string, string][] = [
      ['Fields', cols.map((c) => c.field).join(', ')],
      ['Headers', cols.map((c) => c.header).join(', ')],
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
      label: 'Data-derived columns',
    });
    void demo;
  },
} satisfies Example;
