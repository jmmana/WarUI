import { mountGridDemo } from './_demo/index.js';
import {
  gridStripeIndex,
  gridIsStripedRow,
  gridStripeStyle,
  gridSerializeStripes,
  gridRestoreStripes,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridStripeIndex, gridIsStripedRow, gridStripeStyle, gridSerializeStripes, gridRestoreStripes } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst rows = [0, 1, 2, 3, 4, 5, 6];\nconst state = gridSerializeStripes({ period: 3, color: 'var(--stripe)' });\n    const pairs: [string, string][] = [\n      ['Period 2 striped rows', rows.filter((i) => gridIsStripedRow(i, { period: 2 })).join(', ')],\n      ['Period 3 striped rows', rows.filter((i) => gridIsStripedRow(i, { period: 3 })).join(', ')],\n      ['Saved state', state],\n      ['Restored', JSON.stringify(gridRestoreStripes(state))],\n      ['Style', JSON.stringify(gridStripeStyle(gridRestoreStripes(state)))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Zebra striping with configurable period\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A25-F28',
  title: 'Zebra striping with configurable period',
  description:
    'Stripes follow the visible row order with a configurable period and colour saved in view state.',
  expectedBehavior:
    'Period 2 and period 3 stripe different visible rows and survive a state round trip.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridStripeIndex',
      description:
        'Stripe index of a visible row; stripes follow visible row order, not data order.',
    },
    {
      kind: 'Function',
      name: 'gridIsStripedRow',
      description:
        'The first row of each stripe cycle uses the stripe background.',
    },
    {
      kind: 'Function',
      name: 'gridStripeStyle',
      description: 'gridStripeStyle',
    },
    {
      kind: 'Function',
      name: 'gridSerializeStripes',
      description: 'Period and color are saved in view state.',
    },
    {
      kind: 'Function',
      name: 'gridRestoreStripes',
      description: 'gridRestoreStripes',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [0, 1, 2, 3, 4, 5, 6];
    const state = gridSerializeStripes({ period: 3, color: 'var(--stripe)' });
    const pairs: [string, string][] = [
      [
        'Period 2 striped rows',
        rows.filter((i) => gridIsStripedRow(i, { period: 2 })).join(', '),
      ],
      [
        'Period 3 striped rows',
        rows.filter((i) => gridIsStripedRow(i, { period: 3 })).join(', '),
      ],
      ['Saved state', state],
      ['Restored', JSON.stringify(gridRestoreStripes(state))],
      ['Style', JSON.stringify(gridStripeStyle(gridRestoreStripes(state)))],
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
      label: 'Zebra striping with configurable period',
    });
    void demo;
  },
} satisfies Example;
