import { mountGridDemo } from './_demo/index.js';
import {
  gridAnchorAdjust,
  gridApplyAnchoring,
  GRID_SCROLL_CONTAINER_STYLE,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridAnchorAdjust, gridApplyAnchoring, GRID_SCROLL_CONTAINER_STYLE } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const deltas: number[] = [];\n    const anchor = { firstVisibleId: 'r10', screenTop: 0 };\n    const mid = gridApplyAnchoring(300, anchor, () => 390, (d) => deltas.push(d));\n    const top = gridApplyAnchoring(0, anchor, () => 90);\n    const pairs: [string, string][] = [\n      ['Scroll before', '300'],\n      ['Scroll after inserts', String(mid)],\n      ['onAnchorAdjust delta', deltas.join(', ')],\n      ['At scrollTop 0', String(top)],\n      ['overflow-anchor', GRID_SCROLL_CONTAINER_STYLE['overflow-anchor'] ?? ''],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Scroll anchoring on inserts\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F17',
  title: 'Scroll anchoring on inserts',
  description:
    'Inserting rows above the viewport adjusts scrollTop so the first visible row stays put.',
  expectedBehavior:
    'Three inserted rows shift scroll by their height; at the top they stay visible.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridAnchorAdjust',
      description:
        'Computes the scroll adjustment that keeps the anchored row at the same on-screen position.',
    },
    {
      kind: 'Function',
      name: 'gridApplyAnchoring',
      description:
        'Applies anchoring and reports the delta; at scrollTop 0 inserts at top stay visible.',
    },
    {
      kind: 'Function',
      name: 'GRID_SCROLL_CONTAINER_STYLE',
      description:
        'Native overflow-anchor must be disabled on the container so the grid controls anchoring.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const deltas: number[] = [];
    const anchor = { firstVisibleId: 'r10', screenTop: 0 };
    const mid = gridApplyAnchoring(
      300,
      anchor,
      () => 390,
      (d) => deltas.push(d),
    );
    const top = gridApplyAnchoring(0, anchor, () => 90);
    const pairs: [string, string][] = [
      ['Scroll before', '300'],
      ['Scroll after inserts', String(mid)],
      ['onAnchorAdjust delta', deltas.join(', ')],
      ['At scrollTop 0', String(top)],
      ['overflow-anchor', GRID_SCROLL_CONTAINER_STYLE['overflow-anchor'] ?? ''],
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
      label: 'Scroll anchoring on inserts',
    });
    void demo;
  },
} satisfies Example;
