import { mountGridDemo } from './_demo/index.js';
import { getGridColumnTypeIndicator } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, getGridColumnTypeIndicator } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n\n    const pairs: [string, string][] = [\n      ['number', JSON.stringify(getGridColumnTypeIndicator('number'))],\n      ['date overridden', JSON.stringify(getGridColumnTypeIndicator('date', { date: 'clock' }))],\n      ['hidden', String(getGridColumnTypeIndicator('string', {}, false))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Type indicators in headers\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F51',
  title: 'Type indicators in headers',
  description: 'Headers show a type icon with an accessible label.',
  expectedBehavior: 'Known types map to icons and overrides win.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'getGridColumnTypeIndicator',
      description:
        'Resolves the header type indicator, with overrides and an accessible label.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const pairs: [string, string][] = [
      ['number', JSON.stringify(getGridColumnTypeIndicator('number'))],
      [
        'date overridden',
        JSON.stringify(getGridColumnTypeIndicator('date', { date: 'clock' })),
      ],
      ['hidden', String(getGridColumnTypeIndicator('string', {}, false))],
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
      label: 'Type indicators in headers',
    });
    void demo;
  },
} satisfies Example;
