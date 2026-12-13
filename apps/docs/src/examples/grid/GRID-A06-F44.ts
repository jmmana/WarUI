import { mountGridDemo } from './_demo/index.js';
import { gridBuildRowModel, GridWorkerRowModel } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridBuildRowModel, GridWorkerRowModel } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const rows = [{ id: 'a', dept: 'Ops' }, { id: 'b', dept: 'Dev' }, { id: 'c', dept: 'Ops' }];\n    const q = { groupBy: 'dept', sortBy: 'dept', stages: [] };\n    const w = new GridWorkerRowModel((r, qq) => Promise.resolve(gridBuildRowModel(r, qq)));\n    const viaWorker = await w.run(rows, q);\n    const sync = gridBuildRowModel(rows, q);\n    const cb = await w.run(rows, { ...q, stages: [{ name: 'custom', callback: true }] });\n    const pairs: [string, string][] = [\n      ['Worker order', viaWorker?.order.join(', ') ?? ''],\n      ['Groups', JSON.stringify(viaWorker?.groups)],\n      ['Equals sync', String(JSON.stringify(viaWorker) === JSON.stringify(sync))],\n      ['Callback stage', cb ? 'sync fallback, total ' + cb.total : 'unsupported'],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Worker row-model pipeline\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F44',
  title: 'Worker row-model pipeline',
  description:
    'Grouping and sorting run off the main thread with the same result as the sync path.',
  expectedBehavior:
    'Results match; a callback stage falls back to the synchronous path.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridBuildRowModel',
      description: 'Synchronous reference row model.',
    },
    {
      kind: 'Function',
      name: 'GridWorkerRowModel',
      description:
        'Worker pipeline: newer queries supersede older completions; callback stages follow the sync fallback policy.',
    },
  ],
  sources: gridSources(snippet),
  async render(target) {
    const rows = [
      { id: 'a', dept: 'Ops' },
      { id: 'b', dept: 'Dev' },
      { id: 'c', dept: 'Ops' },
    ];
    const q = { groupBy: 'dept', sortBy: 'dept', stages: [] };
    const w = new GridWorkerRowModel((r, qq) =>
      Promise.resolve(gridBuildRowModel(r, qq)),
    );
    const viaWorker = await w.run(rows, q);
    const sync = gridBuildRowModel(rows, q);
    const cb = await w.run(rows, {
      ...q,
      stages: [{ name: 'custom', callback: true }],
    });
    const pairs: [string, string][] = [
      ['Worker order', viaWorker?.order.join(', ') ?? ''],
      ['Groups', JSON.stringify(viaWorker?.groups)],
      [
        'Equals sync',
        String(JSON.stringify(viaWorker) === JSON.stringify(sync)),
      ],
      [
        'Callback stage',
        cb ? 'sync fallback, total ' + cb.total : 'unsupported',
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
      label: 'Worker row-model pipeline',
    });
    void demo;
  },
} satisfies Example;
