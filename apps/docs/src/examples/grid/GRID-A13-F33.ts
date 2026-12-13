import { mountGridDemo } from './_demo/index.js';
import { windowSeries } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, windowSeries } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const rows = [10, 20, 40].map((v, i) => ({ t: i, v }));\n    const base = { field: 'v', orderBy: 't' };\n    const show = (fn: WarGridWindowFn) => windowSeries(rows, { ...base, fn, alpha: 0.5, default: 0 }).join(', ');\n    const pairs: [string, string][] = [\n      ['Values', '10, 20, 40'],\n      ['lag', show('lag')],\n      ['diff', show('diff')],\n      ['rate', show('rate')],\n      ['EMA (alpha 0.5)', show('ema')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Lag, lead, difference, rate and EMA columns\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A13-F33',
  title: 'Lag, lead, difference, rate and EMA columns',
  description:
    'Time-series columns read neighbours inside a partition or smooth with an exponential moving average.',
  expectedBehavior:
    'Lag, diff, rate and EMA follow the reference values for 10, 20, 40.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'windowSeries',
      description:
        'Lag, lead, diff, rate and EMA columns within partitions ordered by a field.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [10, 20, 40].map((v, i) => ({ t: i, v }));
    const base = { field: 'v', orderBy: 't' };
    const show = (fn: WarGridWindowFn) =>
      windowSeries(rows, { ...base, fn, alpha: 0.5, default: 0 }).join(', ');
    const pairs: [string, string][] = [
      ['Values', '10, 20, 40'],
      ['lag', show('lag')],
      ['diff', show('diff')],
      ['rate', show('rate')],
      ['EMA (alpha 0.5)', show('ema')],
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
      label: 'Lag, lead, difference, rate and EMA columns',
    });
    void demo;
  },
} satisfies Example;
