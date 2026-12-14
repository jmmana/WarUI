import { mountGridDemo } from './_demo/index.js';
import { runWorkerExport } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, runWorkerExport } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst build = (rows: number[], progress: (done: number, total: number) => void) => {\n  progress(rows.length, rows.length);\n  return Uint8Array.from(rows);\n};\nconst main = runWorkerExport([1, 2, 3], { build });\nconst fallback = runWorkerExport([1, 2, 3], { build, exportWorker: true });\nconst cancelled = runWorkerExport([1], { build });\ncancelled.result.catch(() => undefined);\ncancelled.cancel();\nconst pairs: [string, string][] = [\n  ['Main thread', main.mode],\n  ['exportWorker without a worker factory', fallback.mode],\n  ['Cancelled run', 'rejects with WorkerExportCancelledError'],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Export generation in a Web Worker\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A20-F44',
  title: 'Export generation in a Web Worker',
  description:
    'Files are built in a worker so the page stays responsive, with progress, cancellation and a main-thread fallback.',
  expectedBehavior:
    'The worker and the main thread give the same bytes, cancel stops the worker, and a failing worker falls back to the main thread.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'runWorkerExport',
      description:
        'Runs a build job in a worker or the main thread and returns result, cancel and mode.',
    },
    {
      kind: 'Field',
      name: 'exportWorker',
      description: 'true or a worker URL.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const build = (
      rows: number[],
      progress: (done: number, total: number) => void,
    ) => {
      progress(rows.length, rows.length);
      return Uint8Array.from(rows);
    };
    const main = runWorkerExport([1, 2, 3], { build });
    const fallback = runWorkerExport([1, 2, 3], { build, exportWorker: true });
    const cancelled = runWorkerExport([1], { build });
    cancelled.result.catch(() => undefined);
    cancelled.cancel();
    const pairs: [string, string][] = [
      ['Main thread', main.mode],
      ['exportWorker without a worker factory', fallback.mode],
      ['Cancelled run', 'rejects with WorkerExportCancelledError'],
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
      label: 'Export generation in a Web Worker',
    });
    void demo;
  },
} satisfies Example;
