import { mountGridDemo } from './_demo/index.js';
import { resolveEnter } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, resolveEnter } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst cell = { editing: false, writable: true, row: 0, col: 0, rows: 3, cols: 2 };\nconst show = (r: ReturnType<typeof resolveEnter>) => r.type + ' (' + r.row + ',' + r.col + ')';\nconst pairs: [string, string][] = [\n  ['Enter on a writable cell', show(resolveEnter(cell))],\n  ['Enter while editing, valid', show(resolveEnter({ ...cell, editing: true }))],\n  ['Enter while editing, invalid', show(resolveEnter({ ...cell, editing: true, valid: false }))],\n  ['Direction right', show(resolveEnter({ ...cell, editing: true }, { direction: 'right' }))],\n  ['Last row, wrap', show(resolveEnter({ ...cell, writable: false, row: 2 }, { boundary: 'wrap' }))],\n  ['IME composition', show(resolveEnter({ ...cell, composing: true }))],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Configurable Enter actions\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A11-F28',
  title: 'Configurable Enter actions',
  description:
    'Enter opens the editor, commits an edit or moves in a configured direction, with a boundary policy.',
  expectedBehavior:
    'A writable cell opens the editor, a valid commit moves once, an invalid one keeps the editor, and the boundary policy applies at the last row.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'resolveEnter',
      description:
        'Returns what Enter does for the interaction state and options.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const cell = {
      editing: false,
      writable: true,
      row: 0,
      col: 0,
      rows: 3,
      cols: 2,
    };
    const show = (r: ReturnType<typeof resolveEnter>) =>
      r.type + ' (' + r.row + ',' + r.col + ')';
    const pairs: [string, string][] = [
      ['Enter on a writable cell', show(resolveEnter(cell))],
      [
        'Enter while editing, valid',
        show(resolveEnter({ ...cell, editing: true })),
      ],
      [
        'Enter while editing, invalid',
        show(resolveEnter({ ...cell, editing: true, valid: false })),
      ],
      [
        'Direction right',
        show(resolveEnter({ ...cell, editing: true }, { direction: 'right' })),
      ],
      [
        'Last row, wrap',
        show(
          resolveEnter(
            { ...cell, writable: false, row: 2 },
            { boundary: 'wrap' },
          ),
        ),
      ],
      ['IME composition', show(resolveEnter({ ...cell, composing: true }))],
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
      label: 'Configurable Enter actions',
    });
    void demo;
  },
} satisfies Example;
