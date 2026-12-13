import { mountGridDemo } from './_demo/index.js';
import {
  gridSeededRandom,
  GRID_BENCH_HARNESS_VERSION,
  gridRunRenderBenchmark,
  gridBenchRegression,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridSeededRandom, GRID_BENCH_HARNESS_VERSION, gridRunRenderBenchmark, gridBenchRegression } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const sc = { id: 'scroll-10k', seed: 42, rows: 10000, columns: 20 };\n    const env = { userAgent: 'demo', cores: 8 };\n    const a = gridRunRenderBenchmark(sc, env);\n    const b = gridRunRenderBenchmark(sc, env);\n    const reg = gridBenchRegression(100, 120, 10);\n    const pairs: [string, string][] = [\n      ['Run 1 checksum', String(a.checksum)],\n      ['Run 2 checksum', String(b.checksum)],\n      ['Deterministic', String(a.checksum === b.checksum)],\n      ['Harness version', a.harnessVersion],\n      ['Regression vs baseline', reg.deltaPct + '% (' + (reg.regressed ? 'flagged' : 'ok') + ')'],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Reproducible rendering benchmark\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F23',
  title: 'Reproducible rendering benchmark',
  description:
    'Seeded scenarios produce identical checksums with environment metadata.',
  expectedBehavior:
    'Two runs of seed 42 match; a 20 percent slowdown is flagged against the baseline.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridSeededRandom',
      description: 'Seeded PRNG (mulberry32) for deterministic scenario data.',
    },
    {
      kind: 'Function',
      name: 'GRID_BENCH_HARNESS_VERSION',
      description: 'GRID_BENCH_HARNESS_VERSION',
    },
    {
      kind: 'Function',
      name: 'gridRunRenderBenchmark',
      description:
        'Runs a scenario deterministically: the same seed always yields the same checksum.',
    },
    {
      kind: 'Function',
      name: 'gridBenchRegression',
      description:
        'Regression check against a baseline (relative), never absolute promises.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const sc = { id: 'scroll-10k', seed: 42, rows: 10000, columns: 20 };
    const env = { userAgent: 'demo', cores: 8 };
    const a = gridRunRenderBenchmark(sc, env);
    const b = gridRunRenderBenchmark(sc, env);
    const reg = gridBenchRegression(100, 120, 10);
    const pairs: [string, string][] = [
      ['Run 1 checksum', String(a.checksum)],
      ['Run 2 checksum', String(b.checksum)],
      ['Deterministic', String(a.checksum === b.checksum)],
      ['Harness version', a.harnessVersion],
      [
        'Regression vs baseline',
        reg.deltaPct + '% (' + (reg.regressed ? 'flagged' : 'ok') + ')',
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
      label: 'Reproducible rendering benchmark',
    });
    void demo;
  },
} satisfies Example;
