import { mountGridDemo } from './_demo/index.js';
import {
  runGridBenchmark,
  isGridBenchRegression,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, runGridBenchmark, isGridBenchRegression } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const base = { name: 'sort 10k', medianMs: 10, runs: 5 };\n    const current = { name: 'sort 10k', medianMs: 13, runs: 5 };\n    const pairs: [string, string][] = [\n      ['Baseline', `${base.medianMs} ms`],\n      ['Current', `${current.medianMs} ms`],\n      ['Regression at 20%', String(isGridBenchRegression(current, base))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Benchmark harness\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F20',
  title: 'Benchmark harness',
  description:
    'Scenarios run several times and compare to a baseline with a threshold.',
  expectedBehavior: 'A 30% slowdown is a regression at a 20% threshold.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'runGridBenchmark',
      description:
        'Runs a benchmark scenario several times and reports the median.',
    },
    {
      kind: 'Function',
      name: 'isGridBenchRegression',
      description:
        'Compares a result against a baseline with a relative regression threshold.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const base = { name: 'sort 10k', medianMs: 10, runs: 5 };
    const current = { name: 'sort 10k', medianMs: 13, runs: 5 };
    const pairs: [string, string][] = [
      ['Baseline', `${base.medianMs} ms`],
      ['Current', `${current.medianMs} ms`],
      ['Regression at 20%', String(isGridBenchRegression(current, base))],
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
      label: 'Benchmark harness',
    });
    void demo;
  },
} satisfies Example;
