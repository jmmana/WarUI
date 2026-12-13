import { mountGridDemo } from './_demo/index.js';
import {
  compareBenchVersions,
  benchVerdictSymbol,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, compareBenchVersions, benchVerdictSymbol } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const a = { version: '1.1', machineId: 'ref-1', harnessVersion: 'h1', commit: 'a1b2c3', p50: 100, sdMs: 2 };\n    const b = { ...a, version: '1.2', commit: 'd4e5f6', p50: 82 };\n    const r = compareBenchVersions(a, b);\n    const pairs: [string, string][] = [\n      ['Delta', `${r.absolute} ms (${r.percent.toFixed(0)}%)`],\n      ['Verdict', benchVerdictSymbol(r.verdict)],\n      ['Commit', r.commit],\n      ['Other machine', compareBenchVersions(a, { ...b, machineId: 'ref-2' }).warning ?? ''],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Release-to-release comparison viewer\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A28-F17',
  title: 'Release-to-release comparison viewer',
  description:
    'Two published results are compared with absolute and percent deltas, a verdict and a symbol next to colour.',
  expectedBehavior:
    'A faster release shows its delta and a different machine shows a warning.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'compareBenchVersions',
      description:
        'Compares two published results: deltas, significance and a warning when not comparable.',
    },
    {
      kind: 'Function',
      name: 'benchVerdictSymbol',
      description:
        'Symbol shown next to colour so colour is never the only cue.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const a = {
      version: '1.1',
      machineId: 'ref-1',
      harnessVersion: 'h1',
      commit: 'a1b2c3',
      p50: 100,
      sdMs: 2,
    };
    const b = { ...a, version: '1.2', commit: 'd4e5f6', p50: 82 };
    const r = compareBenchVersions(a, b);
    const pairs: [string, string][] = [
      ['Delta', `${r.absolute} ms (${r.percent.toFixed(0)}%)`],
      ['Verdict', benchVerdictSymbol(r.verdict)],
      ['Commit', r.commit],
      [
        'Other machine',
        compareBenchVersions(a, { ...b, machineId: 'ref-2' }).warning ?? '',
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
      label: 'Release-to-release comparison viewer',
    });
    void demo;
  },
} satisfies Example;
