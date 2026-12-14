import { mountGridDemo } from './_demo/index.js';
import { gridOhlcBars, gridOhlcClass } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridOhlcBars, gridOhlcClass } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst map = { open: 'o', high: 'h', low: 'l', close: 'c' };\nconst rows = [\n  { d: '2024-01-01', o: 10, h: 12, l: 9, c: 11 },\n  { d: '2024-01-01', o: 11, h: 15, l: 10, c: 14 },\n  { d: '2024-02-01', o: 14, h: 14, l: 8, c: 9 },\n];\nconst daily = gridOhlcBars(rows, (r) => String(r.d), map);\nconst all = gridOhlcBars(rows, () => 'all', map);\n    const pairs: [string, string][] = [\n      ['Per date', daily.map((b) => b.bucket + ': O' + b.open + ' H' + b.high + ' L' + b.low + ' C' + b.close + ' ' + gridOhlcClass(b)).join(' | ')],\n      ['One bucket', all.map((b) => 'O' + b.open + ' H' + b.high + ' L' + b.low + ' C' + b.close).join(' | ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Candlestick and OHLC charts\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F37',
  title: 'Candlestick and OHLC charts',
  description:
    'Rows are bucketed into OHLC bars using first, high, low and last aggregates with distinct up and down periods.',
  expectedBehavior: 'Changing the bucket regroups the bars.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridOhlcBars',
      description:
        'Buckets rows by key: open = first, high = max, low = min, close = last; up/down is distinct per period.',
    },
    {
      kind: 'Function',
      name: 'gridOhlcClass',
      description: 'gridOhlcClass',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const map = { open: 'o', high: 'h', low: 'l', close: 'c' };
    const rows = [
      { d: '2024-01-01', o: 10, h: 12, l: 9, c: 11 },
      { d: '2024-01-01', o: 11, h: 15, l: 10, c: 14 },
      { d: '2024-02-01', o: 14, h: 14, l: 8, c: 9 },
    ];
    const daily = gridOhlcBars(rows, (r) => String(r.d), map);
    const all = gridOhlcBars(rows, () => 'all', map);
    const pairs: [string, string][] = [
      [
        'Per date',
        daily
          .map(
            (b) =>
              b.bucket +
              ': O' +
              b.open +
              ' H' +
              b.high +
              ' L' +
              b.low +
              ' C' +
              b.close +
              ' ' +
              gridOhlcClass(b),
          )
          .join(' | '),
      ],
      [
        'One bucket',
        all
          .map(
            (b) => 'O' + b.open + ' H' + b.high + ' L' + b.low + ' C' + b.close,
          )
          .join(' | '),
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
      label: 'Candlestick and OHLC charts',
    });
    void demo;
  },
} satisfies Example;
