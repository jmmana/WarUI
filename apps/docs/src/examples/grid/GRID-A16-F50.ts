import { mountGridDemo } from './_demo/index.js';
import {
  gridRegisterAggregator,
  gridAggregateTree,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridRegisterAggregator, gridAggregateTree } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\ngridRegisterAggregator<{ n: number; s: number }>('demoAvg', {\n  init: () => ({ n: 0, s: 0 }),\n  add: (st, v) => ({ n: st.n + 1, s: st.s + v }),\n  merge: (a, b) => ({ n: a.n + b.n, s: a.s + b.s }),\n  result: (st) => st.s / st.n,\n});\ngridRegisterAggregator<number>('demoMax', { init: () => -Infinity, add: (s, v) => Math.max(s, v), result: (s) => s });\nconst kids = [[1, 2], [3, 4, 5]];\nconst avg = gridAggregateTree('demoAvg', kids);\nconst max = gridAggregateTree('demoMax', kids);\n    const pairs: [string, string][] = [\n      ['demoAvg (merge)', String(avg.value) + ', merge used: ' + String(avg.usedMerge)],\n      ['Full scan average', String((1 + 2 + 3 + 4 + 5) / 5)],\n      ['demoMax (no merge)', String(max.value) + ', merge used: ' + String(max.usedMerge)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Mergeable custom aggregators\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A16-F50',
  title: 'Mergeable custom aggregators',
  description:
    'Custom aggregators register init, add, merge and result; merge combines child results at parent levels.',
  expectedBehavior:
    'The mergeable average equals the full scan and the non-mergeable aggregator falls back to scanning.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridRegisterAggregator',
      description: 'gridRegisterAggregator',
    },
    {
      kind: 'Function',
      name: 'gridAggregateTree',
      description:
        'Aggregates child groups: uses merge at the parent level when present, otherwise rescans all values.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    gridRegisterAggregator<{ n: number; s: number }>('demoAvg', {
      init: () => ({ n: 0, s: 0 }),
      add: (st, v) => ({ n: st.n + 1, s: st.s + v }),
      merge: (a, b) => ({ n: a.n + b.n, s: a.s + b.s }),
      result: (st) => st.s / st.n,
    });
    gridRegisterAggregator<number>('demoMax', {
      init: () => -Infinity,
      add: (s, v) => Math.max(s, v),
      result: (s) => s,
    });
    const kids = [
      [1, 2],
      [3, 4, 5],
    ];
    const avg = gridAggregateTree('demoAvg', kids);
    const max = gridAggregateTree('demoMax', kids);
    const pairs: [string, string][] = [
      [
        'demoAvg (merge)',
        String(avg.value) + ', merge used: ' + String(avg.usedMerge),
      ],
      ['Full scan average', String((1 + 2 + 3 + 4 + 5) / 5)],
      [
        'demoMax (no merge)',
        String(max.value) + ', merge used: ' + String(max.usedMerge),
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
      label: 'Mergeable custom aggregators',
    });
    void demo;
  },
} satisfies Example;
