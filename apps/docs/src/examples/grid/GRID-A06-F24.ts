import { mountGridDemo } from './_demo/index.js';
import {
  gridRunOffloaded,
  gridEstimateTextWidth,
  gridEvaluateWorkerCandidates,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridRunOffloaded, gridEstimateTextWidth, gridEvaluateWorkerCandidates } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const task = { name: 'sort', run: (a: number[]) => [...a].sort((x, y) => x - y) };\n    const reasons: string[] = [];\n    const ok = await gridRunOffloaded(task, [3, 1, 2], { enabled: true, startWorker: () => Promise.resolve((i: number[]) => Promise.resolve(task.run(i))) });\n    const fb = await gridRunOffloaded(task, [3, 1, 2], { enabled: true, startWorker: () => Promise.reject(new Error('worker blocked')), onWorkerFallback: (r) => reasons.push(r) });\n    const report = gridEvaluateWorkerCandidates([{ task: 'sort 1M rows', benefitPct: 60, complexity: 'medium' }, { task: 'text measure', benefitPct: 8, complexity: 'high' }]);\n    const pairs: [string, string][] = [\n      ['Worker path', ok.via + ': ' + ok.result.join(',')],\n      ['Fallback path', fb.via + ' (' + reasons.join('') + ')'],\n      ['Results equal', String(ok.result.join() === fb.result.join())],\n      ...report.map((r) => [r.task, r.decision] as [string, string]),\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Worker offloading evaluation\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F24',
  title: 'Worker offloading evaluation',
  description:
    'Tasks run in a worker with automatic main-thread fallback and a ship/no-ship report.',
  expectedBehavior: 'Results match across paths; a failing worker falls back.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridRunOffloaded',
      description:
        'Runs a task in a worker when available, otherwise chunked on the main thread; results are identical.',
    },
    {
      kind: 'Function',
      name: 'gridEstimateTextWidth',
      description:
        'Text width estimate for the worker path; marked as an estimate and corrected by DOM measurement.',
    },
    {
      kind: 'Function',
      name: 'gridEvaluateWorkerCandidates',
      description:
        'Ship/no-ship rule: ship when the measured benefit outweighs complexity.',
    },
  ],
  sources: gridSources(snippet),
  async render(target) {
    const task = {
      name: 'sort',
      run: (a: number[]) => [...a].sort((x, y) => x - y),
    };
    const reasons: string[] = [];
    const ok = await gridRunOffloaded(task, [3, 1, 2], {
      enabled: true,
      startWorker: () =>
        Promise.resolve((i: number[]) => Promise.resolve(task.run(i))),
    });
    const fb = await gridRunOffloaded(task, [3, 1, 2], {
      enabled: true,
      startWorker: () => Promise.reject(new Error('worker blocked')),
      onWorkerFallback: (r) => reasons.push(r),
    });
    const report = gridEvaluateWorkerCandidates([
      { task: 'sort 1M rows', benefitPct: 60, complexity: 'medium' },
      { task: 'text measure', benefitPct: 8, complexity: 'high' },
    ]);
    const pairs: [string, string][] = [
      ['Worker path', ok.via + ': ' + ok.result.join(',')],
      ['Fallback path', fb.via + ' (' + reasons.join('') + ')'],
      ['Results equal', String(ok.result.join() === fb.result.join())],
      ...report.map((r) => [r.task, r.decision] as [string, string]),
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
      label: 'Worker offloading evaluation',
    });
    void demo;
  },
} satisfies Example;
