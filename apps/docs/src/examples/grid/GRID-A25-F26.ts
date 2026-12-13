import { mountGridDemo } from './_demo/index.js';
import { gridHoverClasses, gridHoverFromFocus } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridHoverClasses, gridHoverFromFocus } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst hover = { row: 1, column: 2 };\n    const pairs: [string, string][] = [\n      ['Row only, same row', gridHoverClasses(hover, { row: 1, column: 0 }, { row: true }).join(', ')],\n      ['Row only, other row', gridHoverClasses(hover, { row: 0, column: 0 }, { row: true }).join(', ') || '(none)'],\n      ['All types, hovered cell', gridHoverClasses(hover, { row: 1, column: 2 }, { row: true, column: true, cell: true }).join(', ')],\n      ['Selected + error stay', gridHoverClasses(hover, { row: 1, column: 0 }, { row: true }, { selected: true, error: true }).join(', ')],\n      ['Keyboard focus drives', JSON.stringify(gridHoverFromFocus({ row: 3, column: 1 }, true, undefined))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Row, column and cell hover highlighting\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A25-F26',
  title: 'Row, column and cell hover highlighting',
  description:
    'Row, column and cell highlights are individually enabled and never hide selection, focus or error styles.',
  expectedBehavior:
    'Enabled hover types produce classes and the selected state stays visible.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridHoverClasses',
      description:
        'Highlight classes for a cell; only enabled types show, and selection, focus and error styles are never hidden.',
    },
    {
      kind: 'Function',
      name: 'gridHoverFromFocus',
      description: 'Keyboard focus drives the highlight when enabled.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const hover = { row: 1, column: 2 };
    const pairs: [string, string][] = [
      [
        'Row only, same row',
        gridHoverClasses(hover, { row: 1, column: 0 }, { row: true }).join(
          ', ',
        ),
      ],
      [
        'Row only, other row',
        gridHoverClasses(hover, { row: 0, column: 0 }, { row: true }).join(
          ', ',
        ) || '(none)',
      ],
      [
        'All types, hovered cell',
        gridHoverClasses(
          hover,
          { row: 1, column: 2 },
          { row: true, column: true, cell: true },
        ).join(', '),
      ],
      [
        'Selected + error stay',
        gridHoverClasses(
          hover,
          { row: 1, column: 0 },
          { row: true },
          { selected: true, error: true },
        ).join(', '),
      ],
      [
        'Keyboard focus drives',
        JSON.stringify(
          gridHoverFromFocus({ row: 3, column: 1 }, true, undefined),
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
      label: 'Row, column and cell hover highlighting',
    });
    void demo;
  },
} satisfies Example;
