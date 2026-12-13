import { mountGridDemo } from './_demo/index.js';
import { runGridBehaviorSpec } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, runGridBehaviorSpec } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const r = runGridBehaviorSpec({ sorted: false }, [\n      { action: 'Click header', apply: () => ({ sorted: true }), assert: (s) => s.sorted === true },\n      { action: 'Expect filter', assert: (s) => s.filtered === true },\n    ]);\n    const pairs: [string, string][] = [\n      ['All passed', String(r.passed)],\n      ['Steps', r.results.map((x) => `${x.action}: ${x.passed ? 'ok' : 'fail'}`).join('; ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Executable expected behaviour\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F19',
  title: 'Executable expected behaviour',
  description: 'Each step applies an action and asserts the resulting state.',
  expectedBehavior: 'Passing and failing steps are reported separately.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'runGridBehaviorSpec',
      description:
        'Runs executable expected-behaviour steps against a state and reports failures.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const r = runGridBehaviorSpec({ sorted: false }, [
      {
        action: 'Click header',
        apply: () => ({ sorted: true }),
        assert: (s) => s.sorted === true,
      },
      { action: 'Expect filter', assert: (s) => s.filtered === true },
    ]);
    const pairs: [string, string][] = [
      ['All passed', String(r.passed)],
      [
        'Steps',
        r.results
          .map((x) => `${x.action}: ${x.passed ? 'ok' : 'fail'}`)
          .join('; '),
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
      label: 'Executable expected behaviour',
    });
    void demo;
  },
} satisfies Example;
