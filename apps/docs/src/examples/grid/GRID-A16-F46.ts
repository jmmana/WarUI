import { mountGridDemo } from './_demo/index.js';
import { gridAbsProductAggregate } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridAbsProductAggregate } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst v = [-3, 2, -5];\n    const pairs: [string, string][] = [\n      ['sumAbs', String(gridAbsProductAggregate(v, 'sumAbs'))],\n      ['absSum', String(gridAbsProductAggregate(v, 'absSum'))],\n      ['product', String(gridAbsProductAggregate(v, 'product'))],\n      ['product with zero', String(gridAbsProductAggregate([2, 0, 5], 'product'))],\n      ['product overflow', String(gridAbsProductAggregate([1e200, 1e200], 'product'))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Absolute-value and product aggregates\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A16-F46',
  title: 'Absolute-value and product aggregates',
  description:
    'Sum of absolute values, absolute sum, gross and product aggregates with documented zero and overflow handling.',
  expectedBehavior: 'Gross exposure differs from the absolute net sum.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridAbsProductAggregate',
      description:
        'sumAbs/gross = sum of absolute values; absSum = absolute value of the sum; product = multiplication (overflow gives Infinity -> null).',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const v = [-3, 2, -5];
    const pairs: [string, string][] = [
      ['sumAbs', String(gridAbsProductAggregate(v, 'sumAbs'))],
      ['absSum', String(gridAbsProductAggregate(v, 'absSum'))],
      ['product', String(gridAbsProductAggregate(v, 'product'))],
      [
        'product with zero',
        String(gridAbsProductAggregate([2, 0, 5], 'product')),
      ],
      [
        'product overflow',
        String(gridAbsProductAggregate([1e200, 1e200], 'product')),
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
      label: 'Absolute-value and product aggregates',
    });
    void demo;
  },
} satisfies Example;
