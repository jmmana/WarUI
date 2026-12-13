import { mountGridDemo } from './_demo/index.js';
import { paginateRows, paginationTotals } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, paginateRows, paginationTotals } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst rows = [\n  { id: 'a', depth: 0 }, { id: 'a1', depth: 1 }, { id: 'a2', depth: 1 },\n  { id: 'b', depth: 0 }, { id: 'b1', depth: 1 },\n  { id: 'c', depth: 0 },\n];\nconst show = (pages: { id: string }[][]) => pages.map((p) => p.map((r) => r.id).join(' ')).join(' | ');\nconst pairs: [string, string][] = [\n  ['topLevel, 2 per page', show(paginateRows(rows, 2, 'topLevel'))],\n  ['allRows, 4 per page', show(paginateRows(rows, 4, 'allRows'))],\n  ['Totals topLevel', JSON.stringify(paginationTotals(rows, 2, 'topLevel'))],\n  ['Totals allRows', JSON.stringify(paginationTotals(rows, 2, 'allRows'))],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Pagination modes for expanded child rows\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A19-F27',
  title: 'Pagination modes for expanded child rows',
  description:
    'Pages count only top-level rows, keeping parents with their expanded children, or count every visible row.',
  expectedBehavior:
    'Top-level mode gives page-size parents per page plus all descendants; all-rows mode gives exactly page-size rows; totals follow.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'paginateRows',
      description:
        'Splits visible rows under paginationCount topLevel or allRows.',
    },
    {
      kind: 'Function',
      name: 'paginationTotals',
      description: 'Total and page count for the chosen counting.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { id: 'a', depth: 0 },
      { id: 'a1', depth: 1 },
      { id: 'a2', depth: 1 },
      { id: 'b', depth: 0 },
      { id: 'b1', depth: 1 },
      { id: 'c', depth: 0 },
    ];
    const show = (pages: { id: string }[][]) =>
      pages.map((p) => p.map((r) => r.id).join(' ')).join(' | ');
    const pairs: [string, string][] = [
      ['topLevel, 2 per page', show(paginateRows(rows, 2, 'topLevel'))],
      ['allRows, 4 per page', show(paginateRows(rows, 4, 'allRows'))],
      [
        'Totals topLevel',
        JSON.stringify(paginationTotals(rows, 2, 'topLevel')),
      ],
      ['Totals allRows', JSON.stringify(paginationTotals(rows, 2, 'allRows'))],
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
      label: 'Pagination modes for expanded child rows',
    });
    void demo;
  },
} satisfies Example;
