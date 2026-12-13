import { mountGridDemo } from './_demo/index.js';
import { gridVisibleGroupKeys } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridVisibleGroupKeys } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst tree = [\n  { key: 'A', children: [{ key: 'A1', children: [], rows: [1] }] },\n  { key: 'B', children: [{ key: 'B1', children: [], rows: [1, 2] }, { key: 'B2', children: [], rows: [3] }] },\n];\n    const pairs: [string, string][] = [\n      ['false', gridVisibleGroupKeys(tree, false).join(', ')],\n      ['true', gridVisibleGroupKeys(tree, true).join(', ')],\n      ['leafGroupsOnly', gridVisibleGroupKeys(tree, 'leafGroupsOnly').join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Hide single-child group parents\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A16-F30',
  title: 'Hide single-child group parents',
  description:
    'Groups with exactly one child are not rendered when the option applies.',
  expectedBehavior: 'Group headers shown for each mode.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridVisibleGroupKeys',
      description:
        'Flattens the group tree, skipping group headers that have exactly one child when the option applies.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const tree = [
      { key: 'A', children: [{ key: 'A1', children: [], rows: [1] }] },
      {
        key: 'B',
        children: [
          { key: 'B1', children: [], rows: [1, 2] },
          { key: 'B2', children: [], rows: [3] },
        ],
      },
    ];
    const pairs: [string, string][] = [
      ['false', gridVisibleGroupKeys(tree, false).join(', ')],
      ['true', gridVisibleGroupKeys(tree, true).join(', ')],
      [
        'leafGroupsOnly',
        gridVisibleGroupKeys(tree, 'leafGroupsOnly').join(', '),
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
      label: 'Hide single-child group parents',
    });
    void demo;
  },
} satisfies Example;
