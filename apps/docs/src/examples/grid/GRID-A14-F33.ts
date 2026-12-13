import { mountGridDemo } from './_demo/index.js';
import { createTreePicker } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createTreePicker } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst picker = createTreePicker({\n  pathDisplay: true,\n  treeData: [\n    { id: 'hw', name: 'Hardware', children: [{ id: 'lap', name: 'Laptops' }, { id: 'ph', name: 'Phones' }] },\n    { id: 'sw', name: 'Software' },\n  ],\n});\nconst parent = picker.pick('hw');\npicker.pick('ph');\nconst found = picker.search('phone');\nconst pairs: [string, string][] = [\n  ['Pick a parent (leaf only)', parent.ok ? 'picked' : String(parent.reason)],\n  ['Stored node id', picker.value().join(', ')],\n  ['Cell shows', picker.display('ph')],\n  ['Search \"phone\" visible', found.visible.join(', ')],\n  ['Search expands', found.expanded.join(', ')],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Tree picker editor\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A14-F33',
  title: 'Tree picker editor',
  description:
    'A combo editor with a tree drop-down, search that keeps ancestors, lazy nodes and leaf-only or any-node selection.',
  expectedBehavior:
    'Only allowed nodes can be picked, search expands ancestors of matches, and the display shows the name or the path.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createTreePicker',
      description:
        'Creates the tree picker with search, pick, expand and display.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const picker = createTreePicker({
      pathDisplay: true,
      treeData: [
        {
          id: 'hw',
          name: 'Hardware',
          children: [
            { id: 'lap', name: 'Laptops' },
            { id: 'ph', name: 'Phones' },
          ],
        },
        { id: 'sw', name: 'Software' },
      ],
    });
    const parent = picker.pick('hw');
    picker.pick('ph');
    const found = picker.search('phone');
    const pairs: [string, string][] = [
      [
        'Pick a parent (leaf only)',
        parent.ok ? 'picked' : String(parent.reason),
      ],
      ['Stored node id', picker.value().join(', ')],
      ['Cell shows', picker.display('ph')],
      ['Search "phone" visible', found.visible.join(', ')],
      ['Search expands', found.expanded.join(', ')],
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
      label: 'Tree picker editor',
    });
    void demo;
  },
} satisfies Example;
