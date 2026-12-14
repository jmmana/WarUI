import { mountGridDemo } from './_demo/index.js';
import { gridGroupByArray, gridMultiGroupTotal } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridGroupByArray, gridMultiGroupTotal } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst rows = [{ id: 1, tags: ['a', 'b'], v: 10 }, { id: 2, tags: ['a'], v: 5 }];\nconst g = gridGroupByArray(rows, 'tags');\n    const pairs: [string, string][] = [\n      ['Group a size', String(g.get('a')?.length)],\n      ['Group b size', String(g.get('b')?.length)],\n      ['Total (each copy)', String(gridMultiGroupTotal(rows, 'v', { field: 'tags' }))],\n      ['Total (count once)', String(gridMultiGroupTotal(rows, 'v', { field: 'tags', countMultiMemberOnce: true }))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Multi-group membership\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A16-F32',
  title: 'Multi-group membership',
  description:
    'Records with an array value appear in every listed group and grand totals can count each record once.',
  expectedBehavior: 'Totals differ with count-once on and off.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridGroupByArray',
      description:
        'Builds groups where a record appears in every group listed in its array field.',
    },
    {
      kind: 'Function',
      name: 'gridMultiGroupTotal',
      description:
        'Grand total counts each record once when countMultiMemberOnce is on.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { id: 1, tags: ['a', 'b'], v: 10 },
      { id: 2, tags: ['a'], v: 5 },
    ];
    const g = gridGroupByArray(rows, 'tags');
    const pairs: [string, string][] = [
      ['Group a size', String(g.get('a')?.length)],
      ['Group b size', String(g.get('b')?.length)],
      [
        'Total (each copy)',
        String(gridMultiGroupTotal(rows, 'v', { field: 'tags' })),
      ],
      [
        'Total (count once)',
        String(
          gridMultiGroupTotal(rows, 'v', {
            field: 'tags',
            countMultiMemberOnce: true,
          }),
        ),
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
      label: 'Multi-group membership',
    });
    void demo;
  },
} satisfies Example;
