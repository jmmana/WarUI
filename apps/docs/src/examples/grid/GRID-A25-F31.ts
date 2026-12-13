import { mountGridDemo } from './_demo/index.js';
import {
  gridTransformScaleLimits,
  gridDetectTransformScale,
  gridToLayoutPx,
  gridPopupPosition,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridTransformScaleLimits, gridDetectTransformScale, gridToLayoutPx, gridPopupPosition } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst scale = gridDetectTransformScale({ width: 500, height: 300 }, { width: 1000, height: 600 });\n    const pairs: [string, string][] = [\n      ['Detected scale', String(scale)],\n      ['Override 2', String(gridDetectTransformScale({ width: 500, height: 300 }, { width: 1000, height: 600 }, 2))],\n      ['Column drag 50px (screen)', String(gridToLayoutPx(50, scale)) + ' layout px'],\n      ['Popup position', JSON.stringify(gridPopupPosition({ x: 300, y: 200 }, { x: 100, y: 100 }, scale))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Correct behaviour under CSS transform scaling\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A25-F31',
  title: 'Correct behaviour under CSS transform scaling',
  description:
    'Scale is detected from rendered versus layout size so pointer deltas and popup positions stay correct.',
  expectedBehavior:
    'A grid rendered at half scale converts a 50px drag into 100 layout px.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridTransformScaleLimits',
      description: 'gridTransformScaleLimits',
    },
    {
      kind: 'Function',
      name: 'gridDetectTransformScale',
      description:
        'Detects the scale applied by CSS transforms from rendered vs layout size; an override wins.',
    },
    {
      kind: 'Function',
      name: 'gridToLayoutPx',
      description:
        'Converts a pointer delta in screen px to layout px so hit testing, resizing and drag follow the pointer.',
    },
    {
      kind: 'Function',
      name: 'gridPopupPosition',
      description:
        'Popup position in layout space for an anchor given in screen coordinates.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const scale = gridDetectTransformScale(
      { width: 500, height: 300 },
      { width: 1000, height: 600 },
    );
    const pairs: [string, string][] = [
      ['Detected scale', String(scale)],
      [
        'Override 2',
        String(
          gridDetectTransformScale(
            { width: 500, height: 300 },
            { width: 1000, height: 600 },
            2,
          ),
        ),
      ],
      [
        'Column drag 50px (screen)',
        String(gridToLayoutPx(50, scale)) + ' layout px',
      ],
      [
        'Popup position',
        JSON.stringify(
          gridPopupPosition({ x: 300, y: 200 }, { x: 100, y: 100 }, scale),
        ),
      ],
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
      label: 'Correct behaviour under CSS transform scaling',
    });
    void demo;
  },
} satisfies Example;
