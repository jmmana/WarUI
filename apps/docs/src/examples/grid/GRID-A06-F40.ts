import { mountGridDemo } from './_demo/index.js';
import { GridDualScrollbars } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridDualScrollbars } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const d = new GridDualScrollbars(800);\n    d.scrolled('top', 220);\n    const afterTop = { ...d.offsets };\n    d.scrolled('bottom', 90);\n    const afterBottom = { ...d.offsets };\n    d.setOverflow(0);\n    const pairs: [string, string][] = [\n      ['Dragged top to 220', 'top ' + afterTop.top + ', bottom ' + afterTop.bottom + ', body ' + afterTop.body],\n      ['Dragged bottom to 90', 'top ' + afterBottom.top + ', bottom ' + afterBottom.bottom + ', body ' + afterBottom.body],\n      ['Sync writes', String(d.writes)],\n      ['Visible after overflow removed', String(d.visible)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Top and bottom horizontal scrollbars\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F40',
  title: 'Top and bottom horizontal scrollbars',
  description:
    'Dragging either scrollbar moves the other and the body to the same offset.',
  expectedBehavior:
    'Offsets agree after each drag; removing overflow hides both.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridDualScrollbars',
      description:
        'Two horizontal scrollbars (top and bottom) kept in sync with the body without feedback loops.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const d = new GridDualScrollbars(800);
    d.scrolled('top', 220);
    const afterTop = { ...d.offsets };
    d.scrolled('bottom', 90);
    const afterBottom = { ...d.offsets };
    d.setOverflow(0);
    const pairs: [string, string][] = [
      [
        'Dragged top to 220',
        'top ' +
          afterTop.top +
          ', bottom ' +
          afterTop.bottom +
          ', body ' +
          afterTop.body,
      ],
      [
        'Dragged bottom to 90',
        'top ' +
          afterBottom.top +
          ', bottom ' +
          afterBottom.bottom +
          ', body ' +
          afterBottom.body,
      ],
      ['Sync writes', String(d.writes)],
      ['Visible after overflow removed', String(d.visible)],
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
      label: 'Top and bottom horizontal scrollbars',
    });
    void demo;
  },
} satisfies Example;
