import { mountGridDemo } from './_demo/index.js';
import { GridVirtualFocus } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridVirtualFocus } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const f = new GridVirtualFocus(100000, 8, 25);\n    for (let i = 0; i < 120; i++) f.key('ArrowDown');\n    f.key('PageDown');\n    f.frame();\n    const pairs: [string, string][] = [\n      ['Focused row', String(f.focusedCell.row)],\n      ['Page size', String(f.pageSize())],\n      ['Scroll operations', String(f.scrollWork)],\n      ['Node for row 144 holds focus', String(f.isFocusedNode(144, 0))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Keyboard navigation in virtualized regions\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F18',
  title: 'Keyboard navigation in virtualized regions',
  description:
    'Held keys coalesce into one scroll per frame; PageDown keeps one row of context.',
  expectedBehavior:
    'Focus lands on a logical cell far outside the rendered range.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridVirtualFocus',
      description:
        'Logical focus that survives virtualization; navigation is coalesced per frame.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const f = new GridVirtualFocus(100000, 8, 25);
    for (let i = 0; i < 120; i++) f.key('ArrowDown');
    f.key('PageDown');
    f.frame();
    const pairs: [string, string][] = [
      ['Focused row', String(f.focusedCell.row)],
      ['Page size', String(f.pageSize())],
      ['Scroll operations', String(f.scrollWork)],
      ['Node for row 144 holds focus', String(f.isFocusedNode(144, 0))],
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
      label: 'Keyboard navigation in virtualized regions',
    });
    void demo;
  },
} satisfies Example;
