import { mountGridDemo } from './_demo/index.js';
import {
  gridStickyOffset,
  gridStickyKeepsHeights,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridStickyOffset, gridStickyKeepsHeights } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const row = { rowTop: 1000, rowHeight: 400, contentHeight: 60 };\n    const pairs: [string, string][] = [\n      ['Row top visible (scroll 900)', String(gridStickyOffset({ ...row, scrollTop: 900 }))],\n      ['Top clipped (scroll 1100, inset 10)', String(gridStickyOffset({ ...row, scrollTop: 1100, stickyInset: 10 }))],\n      ['Row ending (scroll 1390)', String(gridStickyOffset({ ...row, scrollTop: 1390 }))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Sticky content in tall rows\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F28',
  title: 'Sticky content in tall rows',
  description:
    'A label inside a tall row follows the viewport and leaves with the row.',
  expectedBehavior:
    'Offset grows while clipped, then stops at the trailing edge.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridStickyOffset',
      description:
        'Offset that keeps content visible inside a tall row while the row is partly clipped.',
    },
    {
      kind: 'Function',
      name: 'gridStickyKeepsHeights',
      description:
        'Row heights are untouched by stickiness: only the content is translated inside its row.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const row = { rowTop: 1000, rowHeight: 400, contentHeight: 60 };
    const pairs: [string, string][] = [
      [
        'Row top visible (scroll 900)',
        String(gridStickyOffset({ ...row, scrollTop: 900 })),
      ],
      [
        'Top clipped (scroll 1100, inset 10)',
        String(gridStickyOffset({ ...row, scrollTop: 1100, stickyInset: 10 })),
      ],
      [
        'Row ending (scroll 1390)',
        String(gridStickyOffset({ ...row, scrollTop: 1390 })),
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
      label: 'Sticky content in tall rows',
    });
    void demo;
  },
} satisfies Example;
