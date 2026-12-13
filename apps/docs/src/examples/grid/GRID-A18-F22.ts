import { mountGridDemo } from './_demo/index.js';
import {
  gridComputeAgg,
  gridChooseComputeMode,
  GridPivotCompute,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridComputeAgg, gridChooseComputeMode, GridPivotCompute } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst compute = new GridPivotCompute('previous pivot');\ncompute.start();\ncompute.cancelPivotCompute();\nconst afterCancel = compute.state;\ncompute.start();\ncompute.finish('new pivot');\n    const pairs: [string, string][] = [\n      ['sum in worker', gridChooseComputeMode('worker', 'sum', [], 'pivot-worker.js').mode],\n      ['custom fn in worker', gridChooseComputeMode('worker', 'myFn', [], 'pivot-worker.js').warning ?? ''],\n      ['No workerUrl (strict CSP)', gridChooseComputeMode('worker', 'sum').warning ?? ''],\n      ['After cancel', afterCancel],\n      ['After finish', compute.state],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Off-Main-Thread Pivot Computation\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F22',
  title: 'Off-Main-Thread Pivot Computation',
  description:
    'Worker mode needs an explicit worker URL and serializable aggregations; cancelling restores the previous pivot.',
  expectedBehavior:
    'Unsafe aggregations fall back to the main thread with a warning and cancel restores the previous state.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridComputeAgg',
      description: 'gridComputeAgg',
    },
    {
      kind: 'Function',
      name: 'gridChooseComputeMode',
      description:
        'Chooses where to compute: custom functions that are neither serializable nor registered fall back to the main thread with a warning.',
    },
    {
      kind: 'Function',
      name: 'GridPivotCompute',
      description: 'Cancellable computation that restores the previous state.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const compute = new GridPivotCompute('previous pivot');
    compute.start();
    compute.cancelPivotCompute();
    const afterCancel = compute.state;
    compute.start();
    compute.finish('new pivot');
    const pairs: [string, string][] = [
      [
        'sum in worker',
        gridChooseComputeMode('worker', 'sum', [], 'pivot-worker.js').mode,
      ],
      [
        'custom fn in worker',
        gridChooseComputeMode('worker', 'myFn', [], 'pivot-worker.js')
          .warning ?? '',
      ],
      [
        'No workerUrl (strict CSP)',
        gridChooseComputeMode('worker', 'sum').warning ?? '',
      ],
      ['After cancel', afterCancel],
      ['After finish', compute.state],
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
      label: 'Off-Main-Thread Pivot Computation',
    });
    void demo;
  },
} satisfies Example;
