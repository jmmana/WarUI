import { mountGridDemo } from './_demo/index.js';
import {
  validateGridRecordLayout,
  gridRecordRowCount,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, validateGridRecordLayout, gridRecordRowCount } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const cells = [{ field: 'name', row: 0, col: 0, colSpan: 2 }, { field: 'email', row: 0, col: 1 }, { field: 'notes', row: 1, col: 0 }];\n    const pairs: [string, string][] = [\n      ['Rows per record', String(gridRecordRowCount(cells))],\n      ['Errors', validateGridRecordLayout(cells).join('; ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Multi-row record layout\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F30',
  title: 'Multi-row record layout',
  description:
    'Each record spans several visual rows and the layout is validated.',
  expectedBehavior: 'Overlapping cells are reported.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'validateGridRecordLayout',
      description:
        'Validates a multi-row record layout: no overlaps, no gaps in the first row.',
    },
    {
      kind: 'Function',
      name: 'gridRecordRowCount',
      description: 'Number of visual rows per record.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const cells = [
      { field: 'name', row: 0, col: 0, colSpan: 2 },
      { field: 'email', row: 0, col: 1 },
      { field: 'notes', row: 1, col: 0 },
    ];
    const pairs: [string, string][] = [
      ['Rows per record', String(gridRecordRowCount(cells))],
      ['Errors', validateGridRecordLayout(cells).join('; ')],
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
      label: 'Multi-row record layout',
    });
    void demo;
  },
} satisfies Example;
