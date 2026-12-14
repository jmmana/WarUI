import { mountGridDemo } from './_demo/index.js';
import { createCellAlignment } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createCellAlignment } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: false };\nconst pairs = (): [string, string][] => {\nconst s2 = createCellAlignment();\nconst cells = [{ rowId: 'ada', columnId: 'age' }, { rowId: 'bob', columnId: 'age' }];\nconst changes = s2.apply(cells, { horizontal: 'end' });\nif (s.t) s2.replay(changes, 'reverse');\nreturn [\n  ['Ada age alignment', JSON.stringify(s2.get('ada', 'age') ?? 'default')],\n  ['Cells changed', String(changes.length)],\n  ['Stored entries', String(Object.keys(s2.snapshot()).length)],\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"User-set cell alignment\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A12-F36',
  title: 'User-set cell alignment',
  description:
    'A range command stores horizontal or vertical alignment as presentation metadata. Values stay intact and every change returns its inverse for history.',
  expectedBehavior:
    'Alignment is kept by row id so it follows sorting, the values never change, and reverting restores the previous alignment.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createCellAlignment',
      description: 'Alignment metadata store keyed by row id and column id.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: false };
    const pairs = (): [string, string][] => {
      const s2 = createCellAlignment();
      const cells = [
        { rowId: 'ada', columnId: 'age' },
        { rowId: 'bob', columnId: 'age' },
      ];
      const changes = s2.apply(cells, { horizontal: 'end' });
      if (s.t) s2.replay(changes, 'reverse');
      return [
        [
          'Ada age alignment',
          JSON.stringify(s2.get('ada', 'age') ?? 'default'),
        ],
        ['Cells changed', String(changes.length)],
        ['Stored entries', String(Object.keys(s2.snapshot()).length)],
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
      label: 'User-set cell alignment',
    });
    demo.toggle('Revert the change', false, (checked) => {
      s.t = checked;
      demo.grid.setRows(rows());
    });
    void demo;
  },
} satisfies Example;
