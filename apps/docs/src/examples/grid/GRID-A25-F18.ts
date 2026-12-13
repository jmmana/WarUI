import { mountGridDemo } from './_demo/index.js';
import {
  gridMinTouchTarget,
  gridTouchTargetSize,
  gridShouldStartRowDrag,
  gridLongPressAction,
  gridTouchCss,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridMinTouchTarget, gridTouchTargetSize, gridShouldStartRowDrag, gridLongPressAction, gridTouchCss } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst touch = { coarsePointer: true, longPressDelay: 400 };\n    const pairs: [string, string][] = [\n      ['Target 24x24 on touch', JSON.stringify(gridTouchTargetSize(24, 24, touch))],\n      ['Target 24x24 on mouse', JSON.stringify(gridTouchTargetSize(24, 24, { coarsePointer: false }))],\n      ['Drag from row body', String(gridShouldStartRowDrag(false, touch))],\n      ['Drag from handle', String(gridShouldStartRowDrag(true, touch))],\n      ['Hold 300ms', gridLongPressAction(300, touch)],\n      ['Hold 450ms', gridLongPressAction(450, touch)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Touch and mobile interaction\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A25-F18',
  title: 'Touch and mobile interaction',
  description:
    'Coarse pointers get 44px targets, row drag starts only from a handle and long press opens the context menu.',
  expectedBehavior:
    'Targets grow, drag from the row is refused and long press fires after the delay.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridMinTouchTarget',
      description: 'gridMinTouchTarget',
    },
    {
      kind: 'Function',
      name: 'gridTouchTargetSize',
      description:
        'Interactive target size: at least 44x44 under a coarse pointer.',
    },
    {
      kind: 'Function',
      name: 'gridShouldStartRowDrag',
      description:
        'Row drag starts only from a drag handle on touch so vertical scroll is never blocked.',
    },
    {
      kind: 'Function',
      name: 'gridLongPressAction',
      description: 'Every hover-only action has a long-press equivalent.',
    },
    {
      kind: 'Function',
      name: 'gridTouchCss',
      description:
        'CSS declarations that stop text selection and callout during long press, without disabling page zoom.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const touch = { coarsePointer: true, longPressDelay: 400 };
    const pairs: [string, string][] = [
      [
        'Target 24x24 on touch',
        JSON.stringify(gridTouchTargetSize(24, 24, touch)),
      ],
      [
        'Target 24x24 on mouse',
        JSON.stringify(gridTouchTargetSize(24, 24, { coarsePointer: false })),
      ],
      ['Drag from row body', String(gridShouldStartRowDrag(false, touch))],
      ['Drag from handle', String(gridShouldStartRowDrag(true, touch))],
      ['Hold 300ms', gridLongPressAction(300, touch)],
      ['Hold 450ms', gridLongPressAction(450, touch)],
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
      label: 'Touch and mobile interaction',
    });
    void demo;
  },
} satisfies Example;
