import { mountGridDemo } from './_demo/index.js';
import { runBenchScenario, benchRunsForSummary } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet = "import { defineWarGrid, runBenchScenario, benchRunsForSummary } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    let ticks = 0;\n    const run = await runBenchScenario('standard', 3, () => undefined, { now: () => (ticks += 4) });\n    const pairs: [string, string][] = [\n      ['Scenario', run.scenarioId],\n      ['Result rows', String(run.rows.length)],\n      ['Status', run.status],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Benchmark lab runner shell\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A28-F01',
  title: 'Benchmark lab runner shell',
  description:
    'The runner mounts each iteration in a fresh container, destroys it, and labels aborted runs incomplete.',
  expectedBehavior:
    'Three iterations yield three result rows and an aborted run is excluded from statistics.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'runBenchScenario',
      description:
        'Runs N iterations of a scenario, each in a fresh container that is always destroyed.',
    },
    {
      kind: 'Function',
      name: 'benchRunsForSummary',
      description:
        'Runs N iterations of a scenario, each in a fresh container that is always destroyed. / export async function runBenchScenario(   scenarioId: string,   iterations: number,   iteration: (container: { id: number }) => Promise<void> | void,   hooks: { aborted?: () => boolean; onDestroy?: (c: { id: number }) => void; now?: () => number } = {}, ): Promise<WarGridBenchRun> {   const now = hooks.now ?? (() => performance.now());   const rows: WarGridBenchResultRow[] = [];   for (let i = 0; i < iterations; i++) {     if (hooks.aborted?.()) return { scenarioId, rows, status: 'incomplete' };     const container = { id: i };     const start = now();     try {       await iteration(container);       rows.push({ iteration: i, durationMs: now() - start });     } finally {       hooks.onDestroy?.(container);     }   }   return { scenarioId, rows, status: 'complete' }; }  / Summary rows exclude incomplete runs.',
    },
  ],
  sources: gridSources(snippet),
  async render(target) {
    let ticks = 0;
    const run = await runBenchScenario('standard', 3, () => undefined, { now: () => (ticks += 4) });
    const pairs: [string, string][] = [
      ['Scenario', run.scenarioId],
      ['Result rows', String(run.rows.length)],
      ['Status', run.status],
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
      label: 'Benchmark lab runner shell',
    });
    void demo;
  },
} satisfies Example;
