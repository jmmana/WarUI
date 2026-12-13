import { mountGridDemo } from './_demo/index.js';
import { transferRows, dropIndex } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, transferRows, dropIndex } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\ntype Row = { id: string };\nconst make = (id: string, init: Row[]) => {\n  let list = [...init];\n  return {\n    id,\n    rows: () => list,\n    insert: (r: Row[], i: number) => void (list = [...list.slice(0, i), ...r, ...list.slice(i)]),\n    remove: (ids: readonly string[]) => void (list = list.filter((r) => !ids.includes(r.id))),\n  };\n};\nconst a = make('a', [{ id: '1' }, { id: '2' }]);\nconst b = make('b', [{ id: 'x' }, { id: 'y' }]);\nconst c = make('c', []);\ntransferRows(a, b, ['1'], dropIndex(0, 'bottom', 2));\ntransferRows(a, c, ['2'], 0, { dropMode: 'copy' });\nconst pairs: [string, string][] = [\n  ['Grid a (source)', a.rows().map((r) => r.id).join(', ') || 'empty'],\n  ['Grid b (moved into)', b.rows().map((r) => r.id).join(', ')],\n  ['Grid c (copy)', c.rows().map((r) => r.id).join(', ') + ' and a keeps 2'],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Drag rows between grids\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A26-F09',
  title: 'Drag rows between grids',
  description:
    'Rows dragged from one grid are inserted into another at the indicated index, as a move or a copy.',
  expectedBehavior:
    'The row lands at the indicator, the source loses it on move and keeps it on copy.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'transferRows',
      description: 'Moves or copies rows between two targets.',
    },
    {
      kind: 'Function',
      name: 'dropIndex',
      description: 'Index implied by a drop indicator.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    type Row = { id: string };
    const make = (id: string, init: Row[]) => {
      let list = [...init];
      return {
        id,
        rows: () => list,
        insert: (r: Row[], i: number) =>
          void (list = [...list.slice(0, i), ...r, ...list.slice(i)]),
        remove: (ids: readonly string[]) =>
          void (list = list.filter((r) => !ids.includes(r.id))),
      };
    };
    const a = make('a', [{ id: '1' }, { id: '2' }]);
    const b = make('b', [{ id: 'x' }, { id: 'y' }]);
    const c = make('c', []);
    transferRows(a, b, ['1'], dropIndex(0, 'bottom', 2));
    transferRows(a, c, ['2'], 0, { dropMode: 'copy' });
    const pairs: [string, string][] = [
      [
        'Grid a (source)',
        a
          .rows()
          .map((r) => r.id)
          .join(', ') || 'empty',
      ],
      [
        'Grid b (moved into)',
        b
          .rows()
          .map((r) => r.id)
          .join(', '),
      ],
      [
        'Grid c (copy)',
        c
          .rows()
          .map((r) => r.id)
          .join(', ') + ' and a keeps 2',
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
      label: 'Drag rows between grids',
    });
    void demo;
  },
} satisfies Example;
