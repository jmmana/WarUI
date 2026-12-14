import { mountGridDemo } from './_demo/index.js';
import { planBlockMove } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, planBlockMove } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: true };\nconst pairs = (): [string, string][] => {\nconst grid = [[1, 2, 3], [4, 5, 6], [7, 8, 9]];\nconst get = (r: number, c: number) => grid[r]?.[c];\nconst bounds = { rows: 3, columns: 3 };\nconst text = (p: ReturnType<typeof planBlockMove>) =>\n  p.rejected ?? p.writes.map((w) => `(${w.row},${w.column}) ${String(w.oldValue)} to ${String(w.newValue)}`).join('; ');\nreturn [\n  ['Move row 0 (cols 0-1) one column right', text(planBlockMove({ top: 0, left: 0, bottom: 0, right: 1 }, { row: 0, column: 1 }, get, bounds))],\n  ['Move a 2x2 block past the edge', text(planBlockMove({ top: 0, left: 0, bottom: 1, right: 1 }, { row: 2, column: 2 }, get, bounds))],\n  ['Drop on the same place', text(planBlockMove({ top: 0, left: 0, bottom: 0, right: 0 }, { row: 0, column: 0 }, get, bounds))],\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Move a contiguous cell block by dragging\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A12-F34',
  title: 'Move a contiguous cell block by dragging',
  description:
    'A move snapshots the source values, plans the destination writes and the source clears together, and handles overlap, bounds and formula rewriting.',
  expectedBehavior:
    'Clears and writes commit as one change set, an overlapping move keeps the right values, and a block that would leave the grid is rejected.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'planBlockMove',
      description: 'Plan a block move as one set of writes.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: true };
    const pairs = (): [string, string][] => {
      const grid = [
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9],
      ];
      const get = (r: number, c: number) => grid[r]?.[c];
      const bounds = { rows: 3, columns: 3 };
      const text = (p: ReturnType<typeof planBlockMove>) =>
        p.rejected ??
        p.writes
          .map(
            (w) =>
              `(${w.row},${w.column}) ${String(w.oldValue)} to ${String(w.newValue)}`,
          )
          .join('; ');
      return [
        [
          'Move row 0 (cols 0-1) one column right',
          text(
            planBlockMove(
              { top: 0, left: 0, bottom: 0, right: 1 },
              { row: 0, column: 1 },
              get,
              bounds,
            ),
          ),
        ],
        [
          'Move a 2x2 block past the edge',
          text(
            planBlockMove(
              { top: 0, left: 0, bottom: 1, right: 1 },
              { row: 2, column: 2 },
              get,
              bounds,
            ),
          ),
        ],
        [
          'Drop on the same place',
          text(
            planBlockMove(
              { top: 0, left: 0, bottom: 0, right: 0 },
              { row: 0, column: 0 },
              get,
              bounds,
            ),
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
      label: 'Move a contiguous cell block by dragging',
    });
    void demo;
  },
} satisfies Example;
