import { mountGridDemo } from './_demo/index.js';
import {
  gridGroupContinuationStrings,
  gridPaginateGroups,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridGroupContinuationStrings, gridPaginateGroups } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst rows = [\n  { group: 'A', label: 'a1' }, { group: 'A', label: 'a2' }, { group: 'A', label: 'a3' },\n  { group: 'B', label: 'b1' }, { group: 'B', label: 'b2' },\n];\nconst pages = gridPaginateGroups(rows, 2);\n    const pairs: [string, string][] = pages.map((p, i) => ['Page ' + (i + 1), p.map((r) => (r.kind === 'row' ? r.text : '[' + r.text + ']')).join(' ')]);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Group continuation across pages\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A16-F35',
  title: 'Group continuation across pages',
  description:
    'Groups that cross page boundaries repeat a header with a continued marker; repeated headers are not rows.',
  expectedBehavior: 'Page 2 starts with a continued header for group A.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridGroupContinuationStrings',
      description: 'gridGroupContinuationStrings',
    },
    {
      kind: 'Function',
      name: 'gridPaginateGroups',
      description:
        'Splits grouped rows into pages and repeats the group header only for groups that cross a page boundary.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { group: 'A', label: 'a1' },
      { group: 'A', label: 'a2' },
      { group: 'A', label: 'a3' },
      { group: 'B', label: 'b1' },
      { group: 'B', label: 'b2' },
    ];
    const pages = gridPaginateGroups(rows, 2);
    const pairs: [string, string][] = pages.map((p, i) => [
      'Page ' + (i + 1),
      p.map((r) => (r.kind === 'row' ? r.text : '[' + r.text + ']')).join(' '),
    ]);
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
      label: 'Group continuation across pages',
    });
    void demo;
  },
} satisfies Example;
