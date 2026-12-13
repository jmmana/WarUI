import { mountGridDemo } from './_demo/index.js';
import { gridTopN } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridTopN } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst groups = [{ key: 'Lima', value: 5 }, { key: 'Cusco', value: 50 }, { key: 'Puno', value: 20 }, { key: 'Tacna', value: 1 }];\nconst r = gridTopN(groups, { n: 2, othersLabel: 'Other cities' });\nconst bottom = gridTopN(groups, { n: 1, direction: 'asc' });\n    const pairs: [string, string][] = [\n      ['Top 2 + Others', r.groups.map((g) => g.key + '=' + g.value).join(', ')],\n      ['Others merged', (r.groups[2]?.merged ?? []).join(', ')],\n      ['Grand total', String(r.total)],\n      ['Bottom 1', bottom.groups.map((g) => g.key + '=' + g.value).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Top-N groups with an Others bucket\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F38',
  title: 'Top-N groups with an Others bucket',
  description:
    'Only the top N groups are shown; the rest merge into an Others bucket and the grand total stays the same.',
  expectedBehavior: 'Others sums the merged groups and the total is unchanged.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridTopN',
      description:
        'Exactly N groups plus an Others bucket whose aggregate equals the sum of merged groups; the grand total is unchanged.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const groups = [
      { key: 'Lima', value: 5 },
      { key: 'Cusco', value: 50 },
      { key: 'Puno', value: 20 },
      { key: 'Tacna', value: 1 },
    ];
    const r = gridTopN(groups, { n: 2, othersLabel: 'Other cities' });
    const bottom = gridTopN(groups, { n: 1, direction: 'asc' });
    const pairs: [string, string][] = [
      ['Top 2 + Others', r.groups.map((g) => g.key + '=' + g.value).join(', ')],
      ['Others merged', (r.groups[2]?.merged ?? []).join(', ')],
      ['Grand total', String(r.total)],
      ['Bottom 1', bottom.groups.map((g) => g.key + '=' + g.value).join(', ')],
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
      label: 'Top-N groups with an Others bucket',
    });
    void demo;
  },
} satisfies Example;
