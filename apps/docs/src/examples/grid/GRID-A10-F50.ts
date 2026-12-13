import { mountGridDemo } from './_demo/index.js';
import {
  buildGridValueTree,
  selectGridValueBranch,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, buildGridValueTree, selectGridValueBranch } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const paths = ['EU/ES/Madrid', 'EU/ES/Sevilla', 'EU/FR/Paris', 'US/NY'];\n    const tree = buildGridValueTree(paths);\n    const pairs: [string, string][] = [\n      ['Top level', tree.map((n) => n.label).join(', ')],\n      ['EU children', tree[0]?.children.map((n) => n.label).join(', ') ?? ''],\n      ['Branch EU/ES', selectGridValueBranch(paths, 'EU/ES').join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Hierarchical value lists\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F50',
  title: 'Hierarchical value lists',
  description:
    'Delimited values form a tree and selecting a branch selects its leaves.',
  expectedBehavior: 'Selecting EU/ES picks both Spanish cities.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'buildGridValueTree',
      description:
        'Builds a hierarchical value list from delimited paths (a/b/c).',
    },
    {
      kind: 'Function',
      name: 'selectGridValueBranch',
      description:
        'All leaf paths under a branch, for selecting a whole branch.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const paths = ['EU/ES/Madrid', 'EU/ES/Sevilla', 'EU/FR/Paris', 'US/NY'];
    const tree = buildGridValueTree(paths);
    const pairs: [string, string][] = [
      ['Top level', tree.map((n) => n.label).join(', ')],
      ['EU children', tree[0]?.children.map((n) => n.label).join(', ') ?? ''],
      ['Branch EU/ES', selectGridValueBranch(paths, 'EU/ES').join(', ')],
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
      label: 'Hierarchical value lists',
    });
    void demo;
  },
} satisfies Example;
