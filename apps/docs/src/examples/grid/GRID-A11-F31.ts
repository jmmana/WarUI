import { mountGridDemo } from './_demo/index.js';
import { arrowTarget, tabTarget } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, arrowTarget, tabTarget } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst layout = { rows: 3, cols: 3 };\nconst show = (t: ReturnType<typeof arrowTarget>) => (t === null ? 'stays' : t === 'exit' ? 'leaves the grid' : '(' + t.row + ',' + t.col + ')');\nconst pairs: [string, string][] = [\n  ['Right at the last column, no wrap', show(arrowTarget(layout, { row: 1, col: 2 }, 'right'))],\n  ['Right at the last column, row wrap', show(arrowTarget(layout, { row: 1, col: 2 }, 'right', { arrowWrapMode: 'row' }))],\n  ['Tab at the right edge', show(tabTarget(layout, { row: 0, col: 2 }, false))],\n  ['Tab on the last cell', show(tabTarget(layout, { row: 2, col: 2 }, false))],\n  ['Tab in exit mode', show(tabTarget(layout, { row: 0, col: 0 }, false, { tabTraversalMode: 'exit' }))],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Wrapping cell navigation\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A11-F31',
  title: 'Wrapping cell navigation',
  description:
    'Arrow and Tab movement can wrap at the grid edges, skip hidden cells, and still leave the grid.',
  expectedBehavior:
    'Right from the last cell wraps to the row start in row mode, Tab moves to the next row, and exit mode lets Tab leave the grid.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'arrowTarget',
      description: 'Next cell for an arrow key under a wrap mode.',
    },
    {
      kind: 'Function',
      name: 'tabTarget',
      description: 'Next cell for Tab, or exit.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const layout = { rows: 3, cols: 3 };
    const show = (t: ReturnType<typeof arrowTarget>) =>
      t === null
        ? 'stays'
        : t === 'exit'
          ? 'leaves the grid'
          : '(' + t.row + ',' + t.col + ')';
    const pairs: [string, string][] = [
      [
        'Right at the last column, no wrap',
        show(arrowTarget(layout, { row: 1, col: 2 }, 'right')),
      ],
      [
        'Right at the last column, row wrap',
        show(
          arrowTarget(layout, { row: 1, col: 2 }, 'right', {
            arrowWrapMode: 'row',
          }),
        ),
      ],
      [
        'Tab at the right edge',
        show(tabTarget(layout, { row: 0, col: 2 }, false)),
      ],
      [
        'Tab on the last cell',
        show(tabTarget(layout, { row: 2, col: 2 }, false)),
      ],
      [
        'Tab in exit mode',
        show(
          tabTarget(layout, { row: 0, col: 0 }, false, {
            tabTraversalMode: 'exit',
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
      label: 'Wrapping cell navigation',
    });
    void demo;
  },
} satisfies Example;
