import { mountGridDemo } from './_demo/index.js';
import { gridSnapOffset, gridApplyScrollMode } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridSnapOffset, gridApplyScrollMode } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const cols = [0, 120, 260, 400, 560];\n    const r = gridApplyScrollMode({ x: 300, y: 137 }, { scrollSnapX: 'snap', scrollSnapY: 'free' }, cols, [], { x: 560, y: 900 });\n    const end = gridSnapOffset(555, cols, 560);\n    const pairs: [string, string][] = [\n      ['Gesture ends at', 'x 300, y 137'],\n      ['Snapped X', String(r.x)],\n      ['Free Y', String(r.y)],\n      ['Near the end', String(end)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Per-axis cell snapping\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F30',
  title: 'Per-axis cell snapping',
  description:
    'Horizontal scroll snaps to column edges while vertical stays free.',
  expectedBehavior:
    'X lands on a boundary, Y keeps the pixel offset, the end is reachable.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridSnapOffset',
      description:
        'Snaps an offset to the nearest boundary, always keeping the maximum offset reachable.',
    },
    {
      kind: 'Function',
      name: 'gridApplyScrollMode',
      description:
        'Per-axis scroll mode: a snapped X axis lands on column edges while a free Y axis keeps pixels.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const cols = [0, 120, 260, 400, 560];
    const r = gridApplyScrollMode(
      { x: 300, y: 137 },
      { scrollSnapX: 'snap', scrollSnapY: 'free' },
      cols,
      [],
      { x: 560, y: 900 },
    );
    const end = gridSnapOffset(555, cols, 560);
    const pairs: [string, string][] = [
      ['Gesture ends at', 'x 300, y 137'],
      ['Snapped X', String(r.x)],
      ['Free Y', String(r.y)],
      ['Near the end', String(end)],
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
      label: 'Per-axis cell snapping',
    });
    void demo;
  },
} satisfies Example;
