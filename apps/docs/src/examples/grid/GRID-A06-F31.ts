import { mountGridDemo } from './_demo/index.js';
import { GridAxisLock } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridAxisLock } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const l = new GridAxisLock();\n    const g1 = [l.wheel(3, 24), l.wheel(9, 6)];\n    l.endGesture();\n    const g2 = l.wheel(30, 4);\n    const off = new GridAxisLock(false).wheel(9, 6);\n    const pairs: [string, string][] = [\n      ['Gesture 1, event 1', 'dx ' + g1[0]!.dx + ', dy ' + g1[0]!.dy],\n      ['Gesture 1, event 2', 'dx ' + g1[1]!.dx + ', dy ' + g1[1]!.dy],\n      ['Gesture 2', 'dx ' + g2.dx + ', dy ' + g2.dy],\n      ['Lock disabled', 'dx ' + off.dx + ', dy ' + off.dy],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Axis lock for trackpad gestures\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F31',
  title: 'Axis lock for trackpad gestures',
  description: 'A gesture is locked to its dominant axis until it ends.',
  expectedBehavior:
    'Horizontal jitter is dropped while locked vertical; the next gesture is free to go sideways.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridAxisLock',
      description:
        'Locks a trackpad gesture to its dominant axis until the gesture ends.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const l = new GridAxisLock();
    const g1 = [l.wheel(3, 24), l.wheel(9, 6)];
    l.endGesture();
    const g2 = l.wheel(30, 4);
    const off = new GridAxisLock(false).wheel(9, 6);
    const pairs: [string, string][] = [
      ['Gesture 1, event 1', 'dx ' + g1[0]!.dx + ', dy ' + g1[0]!.dy],
      ['Gesture 1, event 2', 'dx ' + g1[1]!.dx + ', dy ' + g1[1]!.dy],
      ['Gesture 2', 'dx ' + g2.dx + ', dy ' + g2.dy],
      ['Lock disabled', 'dx ' + off.dx + ', dy ' + off.dy],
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
      label: 'Axis lock for trackpad gestures',
    });
    void demo;
  },
} satisfies Example;
