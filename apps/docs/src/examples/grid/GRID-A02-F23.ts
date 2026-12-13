import { mountGridDemo } from './_demo/index.js';
import {
  gridBenchMethodology,
  gridOverheadPercent,
  gridBuildBenchResult,
  gridBenchExitCode,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridBenchMethodology, gridOverheadPercent, gridBuildBenchResult, gridBenchExitCode } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst scenarios = [{ name: 'scroll 100k rows', rawMs: 10, adapterMs: 11 }, { name: 'update 1k cells', rawMs: 20, adapterMs: 31 }];\nconst result = gridBuildBenchResult('react', scenarios, { adapter: 'react', maxOverheadPercent: 20 });\n    const pairs: [string, string][] = [\n      ['Scenarios', result.scenarios.map((s) => s.name + ': +' + s.overheadPercent + '% ' + (s.withinBudget ? 'ok' : 'OVER')).join('; ')],\n      ['CI exit code', String(gridBenchExitCode(result))],\n      ['Methodology', JSON.stringify(result.methodology)],\n      ['Schema version', String(result.schemaVersion)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Measured Interop Overhead Benchmark\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A02-F23',
  title: 'Measured Interop Overhead Benchmark',
  description:
    "Each adapter's overhead against raw core is compared with a budget and results are stored as versioned JSON.",
  expectedBehavior:
    'A regression beyond the budget makes the CI exit code non-zero.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridBenchMethodology',
      description: 'gridBenchMethodology',
    },
    {
      kind: 'Function',
      name: 'gridOverheadPercent',
      description: 'gridOverheadPercent',
    },
    {
      kind: 'Function',
      name: 'gridBuildBenchResult',
      description:
        'Results JSON with per-scenario budget verdicts; CI fails on any regression.',
    },
    {
      kind: 'Function',
      name: 'gridBenchExitCode',
      description: 'gridBenchExitCode',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const scenarios = [
      { name: 'scroll 100k rows', rawMs: 10, adapterMs: 11 },
      { name: 'update 1k cells', rawMs: 20, adapterMs: 31 },
    ];
    const result = gridBuildBenchResult('react', scenarios, {
      adapter: 'react',
      maxOverheadPercent: 20,
    });
    const pairs: [string, string][] = [
      [
        'Scenarios',
        result.scenarios
          .map(
            (s) =>
              s.name +
              ': +' +
              s.overheadPercent +
              '% ' +
              (s.withinBudget ? 'ok' : 'OVER'),
          )
          .join('; '),
      ],
      ['CI exit code', String(gridBenchExitCode(result))],
      ['Methodology', JSON.stringify(result.methodology)],
      ['Schema version', String(result.schemaVersion)],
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
      label: 'Measured Interop Overhead Benchmark',
    });
    void demo;
  },
} satisfies Example;
