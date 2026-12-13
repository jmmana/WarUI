import { mountGridDemo } from './_demo/index.js';
import { GridMeasuredHeights } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridMeasuredHeights } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const m = new GridMeasuredHeights({ estimatedRowHeight: 30, minRowHeight: 24, maxRowHeight: 80 });\n    const r = m.measure([{ id: 'a', contentHeight: 56, aboveViewport: true }, { id: 'b', contentHeight: 200 }]);\n    const pairs: [string, string][] = [\n      ['Height a', String(m.heightOf('a'))],\n      ['Height b', String(m.heightOf('b'))],\n      ['Clipped', r.clipped.join(', ')],\n      ['Scroll delta', String(r.scrollDelta)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Auto row height from measured content\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F07',
  title: 'Auto row height from measured content',
  description:
    'Measured heights are clamped, cached and anchor the scroll position.',
  expectedBehavior:
    'Row b is clipped at max; scroll shifts by the growth above the viewport.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridMeasuredHeights',
      description:
        'Cache of measured row heights by row id with clamping and scroll anchoring.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const m = new GridMeasuredHeights({
      estimatedRowHeight: 30,
      minRowHeight: 24,
      maxRowHeight: 80,
    });
    const r = m.measure([
      { id: 'a', contentHeight: 56, aboveViewport: true },
      { id: 'b', contentHeight: 200 },
    ]);
    const pairs: [string, string][] = [
      ['Height a', String(m.heightOf('a'))],
      ['Height b', String(m.heightOf('b'))],
      ['Clipped', r.clipped.join(', ')],
      ['Scroll delta', String(r.scrollDelta)],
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
      label: 'Auto row height from measured content',
    });
    void demo;
  },
} satisfies Example;
