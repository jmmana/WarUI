import { mountGridDemo } from './_demo/index.js';
import { createTreeDepthLimit } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createTreeDepthLimit } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst tree = createTreeDepthLimit(\n  [\n    { id: 'root', parentId: null, value: 1 },\n    { id: 'child', parentId: 'root', value: 2 },\n    { id: 'leaf', parentId: 'child', value: 4 },\n  ],\n  { maxVisibleDepth: 1 },\n);\nconst open = new Set(['root', 'child']);\nconst limited = tree.visible(open).join(', ');\nconst hidden = tree.hiddenCount('child');\ntree.setLimit(null);\nconst pairs: [string, string][] = [\n  ['Depth limit 1', limited],\n  ['Hidden under child', String(hidden)],\n  ['Aggregate of root', String(tree.aggregate('root'))],\n  ['No limit', tree.visible(open).join(', ')],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Limit visible tree depth\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A17-F25',
  title: 'Limit visible tree depth',
  description:
    'A maximum depth hides deeper nodes without removing them, keeps aggregates and shows how many descendants are hidden.',
  expectedBehavior:
    'Rows deeper than the limit are not rendered, aggregates include them, and changing the limit keeps expansion.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createTreeDepthLimit',
      description:
        'Creates the limit with visible, hiddenCount, aggregate and setLimit.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const tree = createTreeDepthLimit(
      [
        { id: 'root', parentId: null, value: 1 },
        { id: 'child', parentId: 'root', value: 2 },
        { id: 'leaf', parentId: 'child', value: 4 },
      ],
      { maxVisibleDepth: 1 },
    );
    const open = new Set(['root', 'child']);
    const limited = tree.visible(open).join(', ');
    const hidden = tree.hiddenCount('child');
    tree.setLimit(null);
    const pairs: [string, string][] = [
      ['Depth limit 1', limited],
      ['Hidden under child', String(hidden)],
      ['Aggregate of root', String(tree.aggregate('root'))],
      ['No limit', tree.visible(open).join(', ')],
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
      label: 'Limit visible tree depth',
    });
    void demo;
  },
} satisfies Example;
