import { mountGridDemo } from './_demo/index.js';
import { gridChooseRenderer, gridRenderPoints } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridChooseRenderer, gridRenderPoints } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst ok = { webgl: true, canvas: true };\n    const pairs: [string, string][] = [\n      ['auto, 1M points', gridChooseRenderer('auto', ok, 1_000_000).renderer],\n      ['auto, 100 points', gridChooseRenderer('auto', ok, 100).renderer],\n      ['webgl unavailable', JSON.stringify(gridChooseRenderer('webgl', { webgl: false, canvas: true }, 10))],\n      ['context lost', JSON.stringify(gridChooseRenderer('webgl', { webgl: true, canvas: true, contextLost: true }, 10))],\n      ['Same data (canvas/webgl)', JSON.stringify(gridRenderPoints([{ x: 1, y: 2 }, { x: 2, y: 4 }], 100, 50))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"GPU-accelerated charts for millions of points\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F35',
  title: 'GPU-accelerated charts for millions of points',
  description:
    'The chart renderer is auto, WebGL or canvas and falls back to canvas with a reason when WebGL is unavailable or lost.',
  expectedBehavior:
    'Large data picks WebGL and a lost context falls back to canvas.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridChooseRenderer',
      description:
        'Chooses a renderer; falls back to canvas when WebGL is unavailable or the context is lost, with an event reason.',
    },
    {
      kind: 'Function',
      name: 'gridRenderPoints',
      description:
        'Both renderers draw from the same point list, so they show the same data.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const ok = { webgl: true, canvas: true };
    const pairs: [string, string][] = [
      ['auto, 1M points', gridChooseRenderer('auto', ok, 1_000_000).renderer],
      ['auto, 100 points', gridChooseRenderer('auto', ok, 100).renderer],
      [
        'webgl unavailable',
        JSON.stringify(
          gridChooseRenderer('webgl', { webgl: false, canvas: true }, 10),
        ),
      ],
      [
        'context lost',
        JSON.stringify(
          gridChooseRenderer(
            'webgl',
            { webgl: true, canvas: true, contextLost: true },
            10,
          ),
        ),
      ],
      [
        'Same data (canvas/webgl)',
        JSON.stringify(
          gridRenderPoints(
            [
              { x: 1, y: 2 },
              { x: 2, y: 4 },
            ],
            100,
            50,
          ),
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
      label: 'GPU-accelerated charts for millions of points',
    });
    void demo;
  },
} satisfies Example;
