import { mountGridDemo } from './_demo/index.js';
import { createGridFormatDialog } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridFormatDialog } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const d = createGridFormatDialog({ canFormat: (scope) => scope !== 'col:id' });\n    d.apply('col:price', { numberFormat: '#,##0.00' });\n    d.apply('col:price', { align: 'right' });\n    const pairs: [string, string][] = [\n      ['Price format', JSON.stringify(d.get('col:price'))],\n      ['Id column allowed', String(d.apply('col:id', { bold: true }))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"End-user format dialog\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F50',
  title: 'End-user format dialog',
  description:
    'The dialog applies format settings to a scope and can be restricted.',
  expectedBehavior: 'Settings merge per scope and blocked scopes are refused.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridFormatDialog',
      description:
        'Format dialog model: applies settings to the selected scope when canFormat allows and notifies.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const d = createGridFormatDialog({
      canFormat: (scope) => scope !== 'col:id',
    });
    d.apply('col:price', { numberFormat: '#,##0.00' });
    d.apply('col:price', { align: 'right' });
    const pairs: [string, string][] = [
      ['Price format', JSON.stringify(d.get('col:price'))],
      ['Id column allowed', String(d.apply('col:id', { bold: true }))],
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
      label: 'End-user format dialog',
    });
    void demo;
  },
} satisfies Example;
