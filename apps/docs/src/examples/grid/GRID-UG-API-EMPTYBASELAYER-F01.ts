import { mountGridDemo } from './_demo/index.js';
import { createGridEmptyBaseLayer } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridEmptyBaseLayer } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const layer = createGridEmptyBaseLayer({ rowHeight: 25 });\n    const before = layer.getFillerRowCount(300, 4);\n    layer.setEnabled(false);\n    const pairs: [string, string][] = [\n      ['Filler rows, 4 data rows in 300 px', String(before)],\n      ['After disabling', String(layer.getFillerRowCount(300, 4))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Empty base layer API\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-UG-API-EMPTYBASELAYER-F01',
  title: 'Empty base layer API',
  description:
    'Filler rows fill the viewport below the data and can be toggled at runtime.',
  expectedBehavior: 'Disabling removes all filler rows.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridEmptyBaseLayer',
      description:
        'Empty base layer: filler rows that fill the viewport below the data.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const layer = createGridEmptyBaseLayer({ rowHeight: 25 });
    const before = layer.getFillerRowCount(300, 4);
    layer.setEnabled(false);
    const pairs: [string, string][] = [
      ['Filler rows, 4 data rows in 300 px', String(before)],
      ['After disabling', String(layer.getFillerRowCount(300, 4))],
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
      label: 'Empty base layer API',
    });
    void demo;
  },
} satisfies Example;
