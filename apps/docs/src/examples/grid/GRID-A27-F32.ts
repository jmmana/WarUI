import { mountGridDemo } from './_demo/index.js';
import { collectColumnExamples } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, collectColumnExamples } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const rows = [{ city: 'Lima', ssn: '1' }, { city: 'Quito', ssn: '2' }, { city: 'Lima', ssn: '3' }];\n    const ex = collectColumnExamples(\n      [\n        { field: 'city', aiExamples: 'sample' },\n        { field: 'ssn', sensitive: true, aiExamples: 'sample' },\n      ],\n      rows,\n    );\n    const pairs: [string, string][] = [\n      ['city', JSON.stringify(ex.city)],\n      ['ssn', JSON.stringify(ex.ssn ?? 'withheld')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Column example values as AI context\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A27-F32',
  title: 'Column example values as AI context',
  description:
    'Columns can declare example values or sample them; sensitive columns never contribute values.',
  expectedBehavior:
    'The sampled column shows unique values and the sensitive column is absent.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'collectColumnExamples',
      description:
        'Example values per column for AI context; sensitive columns never contribute values.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { city: 'Lima', ssn: '1' },
      { city: 'Quito', ssn: '2' },
      { city: 'Lima', ssn: '3' },
    ];
    const ex = collectColumnExamples(
      [
        { field: 'city', aiExamples: 'sample' },
        { field: 'ssn', sensitive: true, aiExamples: 'sample' },
      ],
      rows,
    );
    const pairs: [string, string][] = [
      ['city', JSON.stringify(ex.city)],
      ['ssn', JSON.stringify(ex.ssn ?? 'withheld')],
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
      label: 'Column example values as AI context',
    });
    void demo;
  },
} satisfies Example;
