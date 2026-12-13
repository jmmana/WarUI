import { mountGridDemo } from './_demo/index.js';
import { gridScrollExtent, gridEndTarget } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridScrollExtent, gridEndTarget } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const plain = gridScrollExtent({ width: 1000, height: 3000 }, { width: 500, height: 400 }, {});\n    const gap = gridScrollExtent({ width: 1000, height: 3000 }, { width: 500, height: 400 }, { overscrollEndY: 120 });\n    const end = gridEndTarget(100, 8);\n    const pairs: [string, string][] = [\n      ['Max scroll Y (no gap)', String(plain.maxY)],\n      ['Max scroll Y (120px gap)', String(gap.maxY)],\n      ['Row count', '100 (unchanged)'],\n      ['End key focuses', 'row ' + end.row + ', col ' + end.col],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Configurable trailing overscroll\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F32',
  title: 'Configurable trailing overscroll',
  description: 'An extra gap after the last row lets content clear overlays.',
  expectedBehavior:
    'Max scroll grows by the gap; End still targets the last real cell.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridScrollExtent',
      description:
        'Scroll extents with trailing gaps; row and column counts never change.',
    },
    {
      kind: 'Function',
      name: 'gridEndTarget',
      description: 'End key focuses the last real cell, never the gap.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const plain = gridScrollExtent(
      { width: 1000, height: 3000 },
      { width: 500, height: 400 },
      {},
    );
    const gap = gridScrollExtent(
      { width: 1000, height: 3000 },
      { width: 500, height: 400 },
      { overscrollEndY: 120 },
    );
    const end = gridEndTarget(100, 8);
    const pairs: [string, string][] = [
      ['Max scroll Y (no gap)', String(plain.maxY)],
      ['Max scroll Y (120px gap)', String(gap.maxY)],
      ['Row count', '100 (unchanged)'],
      ['End key focuses', 'row ' + end.row + ', col ' + end.col],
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
      label: 'Configurable trailing overscroll',
    });
    void demo;
  },
} satisfies Example;
