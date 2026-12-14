import { mountGridDemo } from './_demo/index.js';
import { gridFitLayout } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridFitLayout } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst cols = [{ width: 100 }, { width: 150 }, { width: 50, hidden: true }, { width: 80 }];\n    const pairs: [string, string][] = [\n      ['fitTable width', String(gridFitLayout(cols, 'fitTable', 1000).gridWidth)],\n      ['stretchLast widths (600px)', gridFitLayout(cols, 'stretchLast', 600).widths.join(', ')],\n      ['After adding a column', String(gridFitLayout([...cols, { width: 20 }], 'fitTable', 1000).gridWidth)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Table width shrinks to fit its columns\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A25-F37',
  title: 'Table width shrinks to fit its columns',
  description:
    'fitTable sizes the grid to its columns and stretchLast grows only the last visible column.',
  expectedBehavior: 'Widths recalculate when columns change.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridFitLayout',
      description:
        'Grid width for fitTable, and per-column widths for stretchLast. Recomputed on data and column changes by calling again.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const cols = [
      { width: 100 },
      { width: 150 },
      { width: 50, hidden: true },
      { width: 80 },
    ];
    const pairs: [string, string][] = [
      [
        'fitTable width',
        String(gridFitLayout(cols, 'fitTable', 1000).gridWidth),
      ],
      [
        'stretchLast widths (600px)',
        gridFitLayout(cols, 'stretchLast', 600).widths.join(', '),
      ],
      [
        'After adding a column',
        String(
          gridFitLayout([...cols, { width: 20 }], 'fitTable', 1000).gridWidth,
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
      label: 'Table width shrinks to fit its columns',
    });
    void demo;
  },
} satisfies Example;
