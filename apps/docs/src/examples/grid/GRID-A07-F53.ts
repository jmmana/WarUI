import { mountGridDemo } from './_demo/index.js';
import { presentGridCompletedRows } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, presentGridCompletedRows } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const tasks = [{ id: 1, done: true }, { id: 2, done: false }, { id: 3, done: true }, { id: 4, done: false }];\n    const out = presentGridCompletedRows(tasks, (t) => t.done, true);\n    const pairs: [string, string][] = [\n      ['Order', out.map((o) => o.row.id).join(', ')],\n      ['Styled', out.filter((o) => o.className).map((o) => o.row.id).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Completed-row presentation\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F53',
  title: 'Completed-row presentation',
  description: 'Completed rows get a style and can sink to the bottom.',
  expectedBehavior: 'Completed rows move last without reordering the others.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'presentGridCompletedRows',
      description:
        'Completed-row presentation: style flag per row and an optional completed-last ordering.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const tasks = [
      { id: 1, done: true },
      { id: 2, done: false },
      { id: 3, done: true },
      { id: 4, done: false },
    ];
    const out = presentGridCompletedRows(tasks, (t) => t.done, true);
    const pairs: [string, string][] = [
      ['Order', out.map((o) => o.row.id).join(', ')],
      [
        'Styled',
        out
          .filter((o) => o.className)
          .map((o) => o.row.id)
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
      label: 'Completed-row presentation',
    });
    void demo;
  },
} satisfies Example;
