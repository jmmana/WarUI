import { mountGridDemo } from './_demo/index.js';
import {
  gridBooleanAggregate,
  gridBooleanAggUpdate,
  gridBooleanAggResult,
  gridBooleanAggDisplay,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridBooleanAggregate, gridBooleanAggUpdate, gridBooleanAggResult, gridBooleanAggDisplay } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst state = { trues: 0, falses: 0 };\n[true, true, false, null].forEach((v) => gridBooleanAggUpdate(state, v, 1));\nconst before = gridBooleanAggResult(state, 'all');\ngridBooleanAggUpdate(state, false, -1);\n    const pairs: [string, string][] = [\n      ['all [true,true,false,null]', gridBooleanAggDisplay(before)],\n      ['any [true,true,false,null]', gridBooleanAggDisplay(gridBooleanAggregate([true, true, false, null], 'any'))],\n      ['all after removing the false', gridBooleanAggDisplay(gridBooleanAggResult(state, 'all'))],\n      ['all [null]', JSON.stringify(gridBooleanAggregate([null], 'all'))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Boolean all and any aggregates\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A16-F41',
  title: 'Boolean all and any aggregates',
  description:
    'All and any aggregate three-valued booleans, ignore nulls and update incrementally.',
  expectedBehavior: 'Results are correct for true, false and null values.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridBooleanAggregate',
      description:
        'Three-valued all/any: nulls are ignored; empty input gives null.',
    },
    {
      kind: 'Function',
      name: 'gridBooleanAggUpdate',
      description: 'Incremental state so adds and removes do not rescan.',
    },
    {
      kind: 'Function',
      name: 'gridBooleanAggResult',
      description: 'gridBooleanAggResult',
    },
    {
      kind: 'Function',
      name: 'gridBooleanAggDisplay',
      description: 'Boolean renderer text for the result.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const state = { trues: 0, falses: 0 };
    [true, true, false, null].forEach((v) => gridBooleanAggUpdate(state, v, 1));
    const before = gridBooleanAggResult(state, 'all');
    gridBooleanAggUpdate(state, false, -1);
    const pairs: [string, string][] = [
      ['all [true,true,false,null]', gridBooleanAggDisplay(before)],
      [
        'any [true,true,false,null]',
        gridBooleanAggDisplay(
          gridBooleanAggregate([true, true, false, null], 'any'),
        ),
      ],
      [
        'all after removing the false',
        gridBooleanAggDisplay(gridBooleanAggResult(state, 'all')),
      ],
      ['all [null]', JSON.stringify(gridBooleanAggregate([null], 'all'))],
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
      label: 'Boolean all and any aggregates',
    });
    void demo;
  },
} satisfies Example;
