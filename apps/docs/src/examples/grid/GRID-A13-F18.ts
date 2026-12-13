import { mountGridDemo } from './_demo/index.js';
import {
  formulaDisplay,
  sortByComputedValue,
  aggregateComputed,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, formulaDisplay, sortByComputedValue, aggregateComputed } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const rows = [\n      { a: { formula: '=1+9', value: 10 } },\n      { a: { formula: '=1+1', value: 2 } },\n    ];\n    const pairs: [string, string][] = [\n      ['Sorted values', sortByComputedValue(rows, 'a').map((r) => formulaDisplay(r.a, false)).join(', ')],\n      ['Show formulas', sortByComputedValue(rows, 'a').map((r) => formulaDisplay(r.a, true)).join(', ')],\n      ['Total', String(aggregateComputed(rows, 'a'))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Computed values in sort, filter, aggregate and display\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A13-F18',
  title: 'Computed values in sort, filter, aggregate and display',
  description:
    'Sorting, filtering and totals use computed values while display can toggle to the formula text.',
  expectedBehavior:
    'Sorting follows 2 then 10 even though formula text sorts differently.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'formulaDisplay',
      description:
        'Display value: the formula text when showFormulas is on, otherwise the computed value.',
    },
    {
      kind: 'Function',
      name: 'sortByComputedValue',
      description:
        'Sorting and filtering always use computed values, never formula text.',
    },
    {
      kind: 'Function',
      name: 'aggregateComputed',
      description: 'Sums computed numeric values of a column for aggregation.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { a: { formula: '=1+9', value: 10 } },
      { a: { formula: '=1+1', value: 2 } },
    ];
    const pairs: [string, string][] = [
      [
        'Sorted values',
        sortByComputedValue(rows, 'a')
          .map((r) => formulaDisplay(r.a, false))
          .join(', '),
      ],
      [
        'Show formulas',
        sortByComputedValue(rows, 'a')
          .map((r) => formulaDisplay(r.a, true))
          .join(', '),
      ],
      ['Total', String(aggregateComputed(rows, 'a'))],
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
      label: 'Computed values in sort, filter, aggregate and display',
    });
    void demo;
  },
} satisfies Example;
