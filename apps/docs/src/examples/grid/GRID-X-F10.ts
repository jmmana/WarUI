import { mountGridDemo } from './_demo/index.js';
import { createGridPresence } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridPresence } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    let clock = 0;\n    const p = createGridPresence(1000, () => clock);\n    p.update({ id: '1', name: 'Bea', color: 'user-1', cell: { rowId: 'r4', field: 'price' } });\n    clock = 600;\n    p.update({ id: '2', name: 'Al', color: 'user-2' });\n    const both = p.getPresence().map((u) => u.name).join(', ');\n    clock = 1300;\n    const pairs: [string, string][] = [\n      ['Online', both],\n      ['Editing r4 price', p.whoIsAt('r4', 'price').join(', ') || 'nobody (timed out)'],\n      ['After timeout', p.getPresence().map((u) => u.name).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Live presence of other users\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-X-F10',
  title: 'Live presence of other users',
  description:
    'Collaborators appear with a colour and their current cell until they time out.',
  expectedBehavior: 'Users that stop sending updates disappear.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridPresence',
      description:
        'Presence tracker: users update where they are and expire after a timeout.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let clock = 0;
    const p = createGridPresence(1000, () => clock);
    p.update({
      id: '1',
      name: 'Bea',
      color: 'user-1',
      cell: { rowId: 'r4', field: 'price' },
    });
    clock = 600;
    p.update({ id: '2', name: 'Al', color: 'user-2' });
    const both = p
      .getPresence()
      .map((u) => u.name)
      .join(', ');
    clock = 1300;
    const pairs: [string, string][] = [
      ['Online', both],
      [
        'Editing r4 price',
        p.whoIsAt('r4', 'price').join(', ') || 'nobody (timed out)',
      ],
      [
        'After timeout',
        p
          .getPresence()
          .map((u) => u.name)
          .join(', '),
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
      label: 'Live presence of other users',
    });
    void demo;
  },
} satisfies Example;
