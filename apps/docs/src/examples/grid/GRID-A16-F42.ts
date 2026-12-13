import { mountGridDemo } from './_demo/index.js';
import { gridArgAggregate } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridArgAggregate } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst rows = [{ n: 'Ana', s: 5 }, { n: 'Beto', s: 9 }, { n: 'Carla', s: 9 }, { n: 'Dani', s: 1 }];\n    const pairs: [string, string][] = [\n      ['maxBy sales (first tie)', String(gridArgAggregate(rows, 'n', { type: 'maxBy', by: 's' }))],\n      ['maxBy sales (last tie)', String(gridArgAggregate(rows, 'n', { type: 'maxBy', by: 's', ties: 'last' }))],\n      ['minBy sales', String(gridArgAggregate(rows, 'n', { type: 'minBy', by: 's' }))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Arg-min and arg-max aggregates\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A16-F42',
  title: 'Arg-min and arg-max aggregates',
  description:
    'The aggregate returns the value of one field from the row with the min or max of another field.',
  expectedBehavior:
    'Best seller is the name with the highest sales; ties follow the documented rule.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridArgAggregate',
      description:
        'Value of `field` from the row with the min or max of `by`; ties use the first row unless ties is last.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { n: 'Ana', s: 5 },
      { n: 'Beto', s: 9 },
      { n: 'Carla', s: 9 },
      { n: 'Dani', s: 1 },
    ];
    const pairs: [string, string][] = [
      [
        'maxBy sales (first tie)',
        String(gridArgAggregate(rows, 'n', { type: 'maxBy', by: 's' })),
      ],
      [
        'maxBy sales (last tie)',
        String(
          gridArgAggregate(rows, 'n', { type: 'maxBy', by: 's', ties: 'last' }),
        ),
      ],
      [
        'minBy sales',
        String(gridArgAggregate(rows, 'n', { type: 'minBy', by: 's' })),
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
      label: 'Arg-min and arg-max aggregates',
    });
    void demo;
  },
} satisfies Example;
