import { mountGridDemo } from './_demo/index.js';
import { gridPivotLayoutRows } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridPivotLayoutRows } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst nodes = [{ key: 'North', value: 30, children: [{ key: 'Lima', value: 10 }, { key: 'Cusco', value: 20 }] }];\nconst show = (layout: 'compact' | 'outline' | 'tabular', pos: 'top' | 'bottom') => gridPivotLayoutRows(nodes, 2, layout, pos).map((r) => '[' + r.cells.join(' | ') + ']').join(' ');\n    const pairs: [string, string][] = [\n      ['compact (top)', show('compact', 'top')],\n      ['outline (top)', show('outline', 'top')],\n      ['tabular (top)', show('tabular', 'top')],\n      ['tabular (bottom)', show('tabular', 'bottom')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Pivot row layouts: compact, outline and tabular\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F30',
  title: 'Pivot row layouts: compact, outline and tabular',
  description:
    'Row layouts render compact, outline or tabular structures with subtotals at the top or bottom.',
  expectedBehavior:
    'Each layout shows the documented structure for the same data.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridPivotLayoutRows',
      description:
        'Rows per layout: compact = one indented column, outline = one column per level with headers, tabular = repeated parent labels. Subtotals at top or bottom.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const nodes = [
      {
        key: 'North',
        value: 30,
        children: [
          { key: 'Lima', value: 10 },
          { key: 'Cusco', value: 20 },
        ],
      },
    ];
    const show = (
      layout: 'compact' | 'outline' | 'tabular',
      pos: 'top' | 'bottom',
    ) =>
      gridPivotLayoutRows(nodes, 2, layout, pos)
        .map((r) => '[' + r.cells.join(' | ') + ']')
        .join(' ');
    const pairs: [string, string][] = [
      ['compact (top)', show('compact', 'top')],
      ['outline (top)', show('outline', 'top')],
      ['tabular (top)', show('tabular', 'top')],
      ['tabular (bottom)', show('tabular', 'bottom')],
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
      label: 'Pivot row layouts: compact, outline and tabular',
    });
    void demo;
  },
} satisfies Example;
