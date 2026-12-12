import { mountGridDemo } from './_demo/index.js';
import { createFlatTreeModel } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createFlatTreeModel } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst model = createFlatTreeModel<{ id: string }>(\n  ({ start, count, expandedKeys }) => {\n    const all = [{ data: { id: 'a' }, depth: 0, hasChildren: true }];\n    if (expandedKeys.includes('a')) all.push({ data: { id: 'a1' }, depth: 1, hasChildren: false });\n    all.push({ data: { id: 'b' }, depth: 0, hasChildren: false });\n    return Promise.resolve({ items: all.slice(start, start + count), total: all.length });\n  },\n  { keyOf: (d) => d.id, rowHeight: 24 },\n);\nawait model.load(0, 10);\nconst collapsed = model.scrollHeight();\nmodel.toggle('a');\nawait model.load(0, 10);\nawait model.refresh();\nconst pairs: [string, string][] = [\n  ['Scroll height, collapsed', collapsed + ' px'],\n  ['Scroll height, a expanded', model.scrollHeight() + ' px'],\n  ['Depth of row 1', String(model.at(1)?.depth)],\n  ['Expansion after refresh', model.expanded().join(', ')],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Flattened hierarchy remote data format\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A17-F28',
  title: 'Flattened hierarchy remote data format',
  description:
    'A provider returns expanded subtrees as a flat depth-first list with depth and the total size of the flattened view.',
  expectedBehavior:
    'Rows render at the provider depth, the scroll height uses the provider total, and refresh keeps expansion.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createFlatTreeModel',
      description: 'Creates the model over a treeDataProvider.',
    },
  ],
  sources: gridSources(snippet),
  async render(target) {
    const model = createFlatTreeModel<{ id: string }>(
      ({ start, count, expandedKeys }) => {
        const all = [{ data: { id: 'a' }, depth: 0, hasChildren: true }];
        if (expandedKeys.includes('a'))
          all.push({ data: { id: 'a1' }, depth: 1, hasChildren: false });
        all.push({ data: { id: 'b' }, depth: 0, hasChildren: false });
        return Promise.resolve({
          items: all.slice(start, start + count),
          total: all.length,
        });
      },
      { keyOf: (d) => d.id, rowHeight: 24 },
    );
    await model.load(0, 10);
    const collapsed = model.scrollHeight();
    model.toggle('a');
    await model.load(0, 10);
    await model.refresh();
    const pairs: [string, string][] = [
      ['Scroll height, collapsed', collapsed + ' px'],
      ['Scroll height, a expanded', model.scrollHeight() + ' px'],
      ['Depth of row 1', String(model.at(1)?.depth)],
      ['Expansion after refresh', model.expanded().join(', ')],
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
      label: 'Flattened hierarchy remote data format',
    });
    void demo;
  },
} satisfies Example;
