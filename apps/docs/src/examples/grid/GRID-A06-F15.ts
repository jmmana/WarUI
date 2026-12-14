import { mountGridDemo } from './_demo/index.js';
import { gridScrollToCell } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridScrollToCell } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    let focusedRect = '';\n    const r = gridScrollToCell({ rowTop: 3000, rowHeight: 30, col: { id: 'c', left: 900, width: 100 }, scrollTop: 0, scrollLeft: 0, viewportHeight: 400, centerWidth: 500, headerHeight: 40, pinnedTop: 30, focus: true, onCellFocused: (x) => { focusedRect = x.top + ',' + x.left; } });\n    const pairs: [string, string][] = [\n      ['scrollTop', String(r.scrollTop)],\n      ['scrollLeft', String(r.scrollLeft)],\n      ['Cell rect top/left', focusedRect],\n      ['Focused', String(r.focused)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"scrollToCell with focus\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F15',
  title: 'scrollToCell with focus',
  description:
    'Row and column offsets are computed together, with header and pinned rows accounted for.',
  expectedBehavior:
    'Rect stays below the header and pinned row; focus callback fires.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridScrollToCell',
      description:
        'Computes both offsets in one step so they apply in the same frame, then optionally focuses.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let focusedRect = '';
    const r = gridScrollToCell({
      rowTop: 3000,
      rowHeight: 30,
      col: { id: 'c', left: 900, width: 100 },
      scrollTop: 0,
      scrollLeft: 0,
      viewportHeight: 400,
      centerWidth: 500,
      headerHeight: 40,
      pinnedTop: 30,
      focus: true,
      onCellFocused: (x) => {
        focusedRect = x.top + ',' + x.left;
      },
    });
    const pairs: [string, string][] = [
      ['scrollTop', String(r.scrollTop)],
      ['scrollLeft', String(r.scrollLeft)],
      ['Cell rect top/left', focusedRect],
      ['Focused', String(r.focused)],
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
      label: 'scrollToCell with focus',
    });
    void demo;
  },
} satisfies Example;
