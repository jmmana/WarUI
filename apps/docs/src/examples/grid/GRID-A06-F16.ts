import { mountGridDemo } from './_demo/index.js';
import {
  GridScrollSuperseded,
  GridScrollAnimator,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridScrollSuperseded, GridScrollAnimator } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const smooth = new GridScrollAnimator({ smoothScrollDuration: 200 });\n    void smooth.scrollTo(1000);\n    smooth.frame(100);\n    const mid = smooth.position;\n    const reduced = new GridScrollAnimator({ reducedMotion: true });\n    void reduced.scrollTo(1000);\n    const pairs: [string, string][] = [\n      ['Smooth at 100/200ms', String(Math.round(mid))],\n      ['Smooth in flight', String(smooth.inFlight)],\n      ['Reduced motion position', String(reduced.position)],\n      ['Reduced motion instant', String(reduced.isInstant())],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Smooth versus instant scrolling\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F16',
  title: 'Smooth versus instant scrolling',
  description:
    'Smooth scrolls ease toward the target; reduced motion makes them instant.',
  expectedBehavior:
    'Instant under reduced motion; smooth mid-frame position is partial.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridScrollSuperseded',
      description: 'GridScrollSuperseded',
    },
    {
      kind: 'Function',
      name: 'GridScrollAnimator',
      description:
        'Frame-by-frame scroll animator: one in-flight scroll, user input cancels, new requests supersede.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const smooth = new GridScrollAnimator({ smoothScrollDuration: 200 });
    void smooth.scrollTo(1000);
    smooth.frame(100);
    const mid = smooth.position;
    const reduced = new GridScrollAnimator({ reducedMotion: true });
    void reduced.scrollTo(1000);
    const pairs: [string, string][] = [
      ['Smooth at 100/200ms', String(Math.round(mid))],
      ['Smooth in flight', String(smooth.inFlight)],
      ['Reduced motion position', String(reduced.position)],
      ['Reduced motion instant', String(reduced.isInstant())],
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
      label: 'Smooth versus instant scrolling',
    });
    void demo;
  },
} satisfies Example;
