import { mountGridDemo } from './_demo/index.js';
import { createCellBorders } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createCellBorders } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: true };\nconst pairs = (): [string, string][] => {\nconst b = createCellBorders();\nb.set({ top: 0, left: 0, bottom: 0, right: 0 }, ['right'], { width: 1, token: 'border-default' });\nb.set({ top: 0, left: 1, bottom: 0, right: 1 }, ['left'], { width: 3, token: 'border-strong' });\nconst edge = (r: number, c: number, side: 'left' | 'right') => {\n  const e = b.resolve(r, c)[side];\n  return e ? e.width + 'px ' + e.token : 'none';\n};\nreturn [\n  ['Cell A right edge (set thin)', edge(0, 0, 'right')],\n  ['Cell B left edge (set thick)', edge(0, 1, 'left')],\n  ['Same edge from both cells', String(edge(0, 0, 'right') === edge(0, 1, 'left'))],\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Cell and range borders\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A12-F37',
  title: 'Cell and range borders',
  description:
    'A formatting command sets border sides on selected cells. A shared edge resolves to one border: the thicker wins and a tie goes to the latest.',
  expectedBehavior: 'Adjacent cells render a single edge for each shared side.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createCellBorders',
      description: 'Border model with deterministic shared-edge precedence.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: true };
    const pairs = (): [string, string][] => {
      const b = createCellBorders();
      b.set({ top: 0, left: 0, bottom: 0, right: 0 }, ['right'], {
        width: 1,
        token: 'border-default',
      });
      b.set({ top: 0, left: 1, bottom: 0, right: 1 }, ['left'], {
        width: 3,
        token: 'border-strong',
      });
      const edge = (r: number, c: number, side: 'left' | 'right') => {
        const e = b.resolve(r, c)[side];
        return e ? e.width + 'px ' + e.token : 'none';
      };
      return [
        ['Cell A right edge (set thin)', edge(0, 0, 'right')],
        ['Cell B left edge (set thick)', edge(0, 1, 'left')],
        [
          'Same edge from both cells',
          String(edge(0, 0, 'right') === edge(0, 1, 'left')),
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
      label: 'Cell and range borders',
    });
    void demo;
  },
} satisfies Example;
