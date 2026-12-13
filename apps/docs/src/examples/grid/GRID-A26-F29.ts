import { mountGridDemo } from './_demo/index.js';
import { createGridGeometry } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridGeometry } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const geo = createGridGeometry({\n      columns: [\n        { id: 'id', width: 50, pinned: 'left' },\n        { id: 'a', width: 100 },\n      ],\n      rowIds: ['r1', 'r2'],\n      rowHeight: 20,\n      headerHeight: 30,\n      viewportWidth: 300,\n      scrollLeft: 0,\n      scrollTop: 0,\n    });\n    const box = geo.getCellBounds('r2', 'a');\n    const hit = geo.hitTest(120, 55);\n    const pairs: [string, string][] = [\n      ['Bounds of r2 / a', JSON.stringify(box)],\n      ['Pointer at 120, 55', JSON.stringify(hit)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Cell geometry and hit-testing API\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A26-F29',
  title: 'Cell geometry and hit-testing API',
  description:
    'Cell bounds and pointer hit-testing account for scroll, pinning and merged cells so overlays can sit exactly on a cell.',
  expectedBehavior:
    'getCellBounds returns viewport rectangles and hitTest maps a pointer to a row, column and area.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridGeometry',
      description:
        'Returns getCellBounds and hitTest for the given layout and scroll position.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const geo = createGridGeometry({
      columns: [
        { id: 'id', width: 50, pinned: 'left' },
        { id: 'a', width: 100 },
      ],
      rowIds: ['r1', 'r2'],
      rowHeight: 20,
      headerHeight: 30,
      viewportWidth: 300,
      scrollLeft: 0,
      scrollTop: 0,
    });
    const box = geo.getCellBounds('r2', 'a');
    const hit = geo.hitTest(120, 55);
    const pairs: [string, string][] = [
      ['Bounds of r2 / a', JSON.stringify(box)],
      ['Pointer at 120, 55', JSON.stringify(hit)],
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
      label: 'Cell geometry and hit-testing API',
    });
    void demo;
  },
} satisfies Example;
