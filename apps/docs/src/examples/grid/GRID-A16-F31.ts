import { mountGridDemo } from './_demo/index.js';
import { gridDistributeAggregate } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridDistributeAggregate } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst kids = [10, 20, 30];\n    const pairs: [string, string][] = [\n      ['uniform 100', gridDistributeAggregate(100, kids, 'uniform').join(', ')],\n      ['proportional 90', gridDistributeAggregate(90, kids, 'proportional').join(', ')],\n      ['overwrite 7', gridDistributeAggregate(7, kids, 'overwrite').join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Edit group aggregates and distribute to children\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A16-F31',
  title: 'Edit group aggregates and distribute to children',
  description:
    'Editing a group total distributes it to children with uniform, proportional or overwrite strategies and exact rounding.',
  expectedBehavior: 'Children sum to the edited value for each strategy.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridDistributeAggregate',
      description:
        'Distributes an edited aggregate value across children so the children sum equals the target exactly.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const kids = [10, 20, 30];
    const pairs: [string, string][] = [
      ['uniform 100', gridDistributeAggregate(100, kids, 'uniform').join(', ')],
      [
        'proportional 90',
        gridDistributeAggregate(90, kids, 'proportional').join(', '),
      ],
      ['overwrite 7', gridDistributeAggregate(7, kids, 'overwrite').join(', ')],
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
      label: 'Edit group aggregates and distribute to children',
    });
    void demo;
  },
} satisfies Example;
