import { mountGridDemo } from './_demo/index.js';
import {
  resizeSelectionRange,
  selectionHandlePositions,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, resizeSelectionRange, selectionHandlePositions } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: true };\nconst pairs = (): [string, string][] => {\nconst range = { top: 2, left: 1, bottom: 4, right: 3 };\nconst text = (r: typeof range) => `rows ${r.top}-${r.bottom}, columns ${r.left}-${r.right}`;\nconst bounds = { rows: 10, columns: 5 };\nreturn [\n  ['Start', text(range)],\n  ['Drag the south handle to row 7', text(resizeSelectionRange(range, 's', { row: 7, column: 0 }, bounds))],\n  ['Drag the north handle past the bottom', text(resizeSelectionRange(range, 'n', { row: 8, column: 0 }, bounds))],\n  ['Drag the corner outside the grid', text(resizeSelectionRange(range, 'se', { row: 99, column: 99 }, bounds))],\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Range selection resize handles\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A12-F29',
  title: 'Range selection resize handles',
  description:
    'Handles on the corners and edges of a selection move one edge or corner to the pointer, clamp to the grid and flip when they cross the opposite edge.',
  expectedBehavior:
    'Dragging a handle changes the selection geometry only, never cell values.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'resizeSelectionRange',
      description: 'New range after a handle moves to a cell.',
    },
    {
      kind: 'Function',
      name: 'selectionHandlePositions',
      description: 'The eight handle anchors of a range.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: true };
    const pairs = (): [string, string][] => {
      const range = { top: 2, left: 1, bottom: 4, right: 3 };
      const text = (r: typeof range) =>
        `rows ${r.top}-${r.bottom}, columns ${r.left}-${r.right}`;
      const bounds = { rows: 10, columns: 5 };
      return [
        ['Start', text(range)],
        [
          'Drag the south handle to row 7',
          text(resizeSelectionRange(range, 's', { row: 7, column: 0 }, bounds)),
        ],
        [
          'Drag the north handle past the bottom',
          text(resizeSelectionRange(range, 'n', { row: 8, column: 0 }, bounds)),
        ],
        [
          'Drag the corner outside the grid',
          text(
            resizeSelectionRange(range, 'se', { row: 99, column: 99 }, bounds),
          ),
        ],
      ];
    };
    const rows = (): Row[] =>
      pairs().map(([input, result], i) => ({
        id: String(i + 1),
        input,
        result,
      }));
    const demo = mountGridDemo<Row>(target, {
      data: rows(),
      columns: [
        { id: 'input', field: 'input', header: 'Case', width: 260 },
        { id: 'result', field: 'result', header: 'Outcome', width: 340 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Range selection resize handles',
    });
    void demo;
  },
} satisfies Example;
