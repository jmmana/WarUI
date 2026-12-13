import { mountGridDemo } from './_demo/index.js';
import { gridDistinctAggregate } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridDistinctAggregate } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst v = ['a', 'b', 'b', 'a', null];\n    const pairs: [string, string][] = [\n      ['distinctCount', String(gridDistinctAggregate(v, 'distinctCount'))],\n      ['mode (tie to first)', String(gridDistinctAggregate(v, 'mode'))],\n      ['unique', JSON.stringify(gridDistinctAggregate(v, 'unique'))],\n      ['unique (same)', JSON.stringify(gridDistinctAggregate(['z', 'z'], 'unique'))],\n      ['uniqueValues', JSON.stringify(gridDistinctAggregate(v, 'uniqueValues'))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Distinct count, mode and unique aggregates\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A16-F39',
  title: 'Distinct count, mode and unique aggregates',
  description:
    'Distinct count, mode and unique aggregate functions with documented null and tie handling.',
  expectedBehavior:
    'Duplicates collapse, mode ties go to the first value and unique is blank when values differ.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridDistinctAggregate',
      description:
        'Distinct count, mode (ties go to the first value seen), unique (blank when values differ) and unique values.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const v = ['a', 'b', 'b', 'a', null];
    const pairs: [string, string][] = [
      ['distinctCount', String(gridDistinctAggregate(v, 'distinctCount'))],
      ['mode (tie to first)', String(gridDistinctAggregate(v, 'mode'))],
      ['unique', JSON.stringify(gridDistinctAggregate(v, 'unique'))],
      [
        'unique (same)',
        JSON.stringify(gridDistinctAggregate(['z', 'z'], 'unique')),
      ],
      [
        'uniqueValues',
        JSON.stringify(gridDistinctAggregate(v, 'uniqueValues')),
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
      label: 'Distinct count, mode and unique aggregates',
    });
    void demo;
  },
} satisfies Example;
