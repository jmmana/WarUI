import { mountGridDemo } from './_demo/index.js';
import {
  gridRangeAggregate,
  gridExtentAggregate,
  gridNetChangeAggregate,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridRangeAggregate, gridExtentAggregate, gridNetChangeAggregate } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst rows = [{ day: 3, price: 30 }, { day: 1, price: 10 }, { day: 2, price: 25 }];\nconst prices = rows.map((r) => r.price);\n    const pairs: [string, string][] = [\n      ['range', String(gridRangeAggregate(prices))],\n      ['extent', JSON.stringify(gridExtentAggregate(prices))],\n      ['netChange by day', String(gridNetChangeAggregate(rows, 'price', 'day'))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Range, extent and net-change aggregates\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A16-F44',
  title: 'Range, extent and net-change aggregates',
  description:
    'Range, extent and net change aggregate a column; net change orders rows by a field, not by display order.',
  expectedBehavior:
    'Rows displayed out of order still give the date-ordered net change.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridRangeAggregate',
      description: 'Range = max - min.',
    },
    {
      kind: 'Function',
      name: 'gridExtentAggregate',
      description: 'Extent returns both ends.',
    },
    {
      kind: 'Function',
      name: 'gridNetChangeAggregate',
      description:
        'Net change uses the first and last rows by the order field, not by display order.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { day: 3, price: 30 },
      { day: 1, price: 10 },
      { day: 2, price: 25 },
    ];
    const prices = rows.map((r) => r.price);
    const pairs: [string, string][] = [
      ['range', String(gridRangeAggregate(prices))],
      ['extent', JSON.stringify(gridExtentAggregate(prices))],
      [
        'netChange by day',
        String(gridNetChangeAggregate(rows, 'price', 'day')),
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
      label: 'Range, extent and net-change aggregates',
    });
    void demo;
  },
} satisfies Example;
