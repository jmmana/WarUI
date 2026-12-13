import { mountGridDemo } from './_demo/index.js';
import { gridSortGroups } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridSortGroups } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst groups = [\n  { key: 'a', count: 3, aggregates: { total: 10 } },\n  { key: 'b', count: 1, aggregates: { total: 50 } },\n  { key: 'c', count: 2, aggregates: { total: 30 } },\n];\nconst edited = groups.map((g) => (g.key === 'a' ? { ...g, aggregates: { total: 99 } } : g));\n    const pairs: [string, string][] = [\n      ['By total desc', gridSortGroups(groups, { level: 0, by: 'total', direction: 'desc' }).map((g) => g.key).join(', ')],\n      ['By count asc', gridSortGroups(groups, { level: 0, by: 'count', direction: 'asc' }).map((g) => g.key).join(', ')],\n      ['After edit', gridSortGroups(edited, { level: 0, by: 'total', direction: 'desc' }).map((g) => g.key).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Sort groups by summary value or size\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A16-F34',
  title: 'Sort groups by summary value or size',
  description:
    'Groups at a level are ordered by key, count or an aggregate and reorder when aggregates change.',
  expectedBehavior: "Order changes after an edit raises one group's total.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridSortGroups',
      description:
        'Orders groups at one level by key, size or an aggregate id; inner row sorting is untouched.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const groups = [
      { key: 'a', count: 3, aggregates: { total: 10 } },
      { key: 'b', count: 1, aggregates: { total: 50 } },
      { key: 'c', count: 2, aggregates: { total: 30 } },
    ];
    const edited = groups.map((g) =>
      g.key === 'a' ? { ...g, aggregates: { total: 99 } } : g,
    );
    const pairs: [string, string][] = [
      [
        'By total desc',
        gridSortGroups(groups, { level: 0, by: 'total', direction: 'desc' })
          .map((g) => g.key)
          .join(', '),
      ],
      [
        'By count asc',
        gridSortGroups(groups, { level: 0, by: 'count', direction: 'asc' })
          .map((g) => g.key)
          .join(', '),
      ],
      [
        'After edit',
        gridSortGroups(edited, { level: 0, by: 'total', direction: 'desc' })
          .map((g) => g.key)
          .join(', '),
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
      label: 'Sort groups by summary value or size',
    });
    void demo;
  },
} satisfies Example;
