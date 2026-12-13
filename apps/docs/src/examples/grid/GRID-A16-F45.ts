import { mountGridDemo } from './_demo/index.js';
import { gridPercentDisplay } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridPercentDisplay } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst kids = [1, 1, 1];\nconst parent = gridPercentDisplay(kids, 3, 'percentOfParent');\nconst total = gridPercentDisplay([30, 20], 200, 'percentOfTotal');\n    const pairs: [string, string][] = [\n      ['percentOfParent', parent.map((c) => c.text).join(' ')],\n      ['Sum', String(Math.round(parent.reduce((a, c) => a + c.display, 0) * 10) / 10)],\n      ['percentOfTotal (30,20 of 200)', total.map((c) => c.text).join(' ')],\n      ['Tooltip', total[0]?.title ?? ''],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Percent of parent and of total aggregates\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A16-F45',
  title: 'Percent of parent and of total aggregates',
  description:
    'Aggregates can display as percent of parent or total; siblings sum to exactly 100 and raw values stay in the tooltip.',
  expectedBehavior: 'Three equal children show 33.4, 33.3 and 33.3 percent.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridPercentDisplay',
      description:
        'Percent display for sibling values; rounding remainder goes to the largest value so siblings sum to exactly 100.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const kids = [1, 1, 1];
    const parent = gridPercentDisplay(kids, 3, 'percentOfParent');
    const total = gridPercentDisplay([30, 20], 200, 'percentOfTotal');
    const pairs: [string, string][] = [
      ['percentOfParent', parent.map((c) => c.text).join(' ')],
      [
        'Sum',
        String(Math.round(parent.reduce((a, c) => a + c.display, 0) * 10) / 10),
      ],
      ['percentOfTotal (30,20 of 200)', total.map((c) => c.text).join(' ')],
      ['Tooltip', total[0]?.title ?? ''],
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
      label: 'Percent of parent and of total aggregates',
    });
    void demo;
  },
} satisfies Example;
