import { mountGridDemo } from './_demo/index.js';
import { createRowResizer } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createRowResizer } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst events: string[] = [];\nconst resizer = createRowResizer({\n  minRowHeight: 24,\n  maxRowHeight: 120,\n  measure: (id) => (id === 'tall' ? 400 : 48),\n  onRowResizeEnd: (e) => events.push(e.rowId + ' ' + e.oldHeight + ' to ' + e.newHeight),\n});\nresizer.begin('r1');\nconst tooBig = resizer.drag(500);\nconst tooSmall = resizer.drag(-500);\nresizer.drag(18);\nresizer.end();\nconst pairs: [string, string][] = [\n  ['Drag far down', tooBig + ' px (max 120)'],\n  ['Drag far up', tooSmall + ' px (min 24)'],\n  ['Event', events.join('; ')],\n  ['Other rows', resizer.heightOf('r2') + ' px'],\n  ['Double click on a tall row', resizer.autoFit('tall') + ' px'],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Drag to resize row height\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A19-F25',
  title: 'Drag to resize row height',
  description:
    'Rows are resized by dragging their border or row-number grip within minimum and maximum heights, per record or for all rows.',
  expectedBehavior:
    'Heights stay within the limits, single mode follows the record, events report old and new height, and a double click fits the content.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createRowResizer',
      description:
        'Creates the resizer with begin, drag, end, autoFit and resetRowHeights.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const events: string[] = [];
    const resizer = createRowResizer({
      minRowHeight: 24,
      maxRowHeight: 120,
      measure: (id) => (id === 'tall' ? 400 : 48),
      onRowResizeEnd: (e) =>
        events.push(e.rowId + ' ' + e.oldHeight + ' to ' + e.newHeight),
    });
    resizer.begin('r1');
    const tooBig = resizer.drag(500);
    const tooSmall = resizer.drag(-500);
    resizer.drag(18);
    resizer.end();
    const pairs: [string, string][] = [
      ['Drag far down', tooBig + ' px (max 120)'],
      ['Drag far up', tooSmall + ' px (min 24)'],
      ['Event', events.join('; ')],
      ['Other rows', resizer.heightOf('r2') + ' px'],
      ['Double click on a tall row', resizer.autoFit('tall') + ' px'],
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
      label: 'Drag to resize row height',
    });
    void demo;
  },
} satisfies Example;
