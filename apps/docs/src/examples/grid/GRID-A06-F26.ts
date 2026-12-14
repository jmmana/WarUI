import { mountGridDemo } from './_demo/index.js';
import {
  gridChooseCanvasRenderer,
  GRID_CANVAS_DPR_MATRIX,
  gridCanvasBackingSize,
  gridRendererDecision,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridChooseCanvasRenderer, GRID_CANVAS_DPR_MATRIX, gridCanvasBackingSize, gridRendererDecision } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const reasons: string[] = [];\n    const def = gridChooseCanvasRenderer(undefined, { canvas: true, a11yMirror: true });\n    const exp = gridChooseCanvasRenderer('hybrid-canvas-experimental', { canvas: true, a11yMirror: false }, (r) => reasons.push(r));\n    const dec = gridRendererDecision(false, 12);\n    const pairs: [string, string][] = [\n      ['Default renderer', def.renderer],\n      ['Experimental requested', exp.renderer + ' (fallback: ' + reasons.join('') + ')'],\n      ['Warning', exp.warnings[0] ?? ''],\n      ['DPR 2 backing store', gridCanvasBackingSize(200, 30, 2).width + 'x' + gridCanvasBackingSize(200, 30, 2).height],\n      ['Decision', dec.decision + ': ' + dec.reasons.join('; ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Canvas renderer evaluation\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F26',
  title: 'Canvas renderer evaluation',
  description:
    'The experimental canvas renderer is opt-in, warns, falls back and needs a go/no-go decision.',
  expectedBehavior:
    'Default is DOM; without an accessibility mirror the choice falls back.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridChooseCanvasRenderer',
      description:
        'Chooses a renderer: experimental canvas is off by default, warns when enabled, falls back to DOM.',
    },
    {
      kind: 'Function',
      name: 'GRID_CANVAS_DPR_MATRIX',
      description: 'Device pixel ratios the visual regression suite covers.',
    },
    {
      kind: 'Function',
      name: 'gridCanvasBackingSize',
      description: 'Backing store size so text stays sharp at the given DPR.',
    },
    {
      kind: 'Function',
      name: 'gridRendererDecision',
      description:
        'Go/no-go: promoted only with a11y parity and a measured improvement.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const reasons: string[] = [];
    const def = gridChooseCanvasRenderer(undefined, {
      canvas: true,
      a11yMirror: true,
    });
    const exp = gridChooseCanvasRenderer(
      'hybrid-canvas-experimental',
      { canvas: true, a11yMirror: false },
      (r) => reasons.push(r),
    );
    const dec = gridRendererDecision(false, 12);
    const pairs: [string, string][] = [
      ['Default renderer', def.renderer],
      [
        'Experimental requested',
        exp.renderer + ' (fallback: ' + reasons.join('') + ')',
      ],
      ['Warning', exp.warnings[0] ?? ''],
      [
        'DPR 2 backing store',
        gridCanvasBackingSize(200, 30, 2).width +
          'x' +
          gridCanvasBackingSize(200, 30, 2).height,
      ],
      ['Decision', dec.decision + ': ' + dec.reasons.join('; ')],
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
      label: 'Canvas renderer evaluation',
    });
    void demo;
  },
} satisfies Example;
