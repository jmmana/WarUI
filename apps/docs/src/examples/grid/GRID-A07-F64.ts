import { mountGridDemo } from './_demo/index.js';
import {
  getGridCompactHeaderLabel,
  createGridRecordHeaderMode,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, getGridCompactHeaderLabel, createGridRecordHeaderMode } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n\n    const pairs: [string, string][] = [\n      ['Qty', getGridCompactHeaderLabel('Qty')],\n      ['Date of Birth', getGridCompactHeaderLabel('Date of Birth')],\n      ['Registration', getGridCompactHeaderLabel('Registration')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Compact headers for record layouts\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F64',
  title: 'Compact headers for record layouts',
  description:
    'Multi-row record headers shorten to initials or truncated labels.',
  expectedBehavior: 'Short labels stay, multi-word labels become initials.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'getGridCompactHeaderLabel',
      description:
        'Compact header labels for multi-row records: one label per record cell, shortened to maxChars.',
    },
    {
      kind: 'Function',
      name: 'createGridRecordHeaderMode',
      description: 'Header mode controller that notifies on change.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const pairs: [string, string][] = [
      ['Qty', getGridCompactHeaderLabel('Qty')],
      ['Date of Birth', getGridCompactHeaderLabel('Date of Birth')],
      ['Registration', getGridCompactHeaderLabel('Registration')],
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
      label: 'Compact headers for record layouts',
    });
    void demo;
  },
} satisfies Example;
