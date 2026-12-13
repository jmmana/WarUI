import { mountGridDemo } from './_demo/index.js';
import { createPinnedGhosts } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createPinnedGhosts } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst rows = ['a', 'b', 'c', 'd'].map((id) => ({ id }));\nconst pins = createPinnedGhosts<{ id: string }>();\npins.pin('d');\npins.select('d');\nconst body = pins.body(rows).map((r) => r.id + (r.ghost ? ' (copy)' : '')).join(', ');\nconst jump = pins.scrollToRowCopy('d', rows, 2);\nconst missing = pins.scrollToRowCopy('d', rows.slice(0, 2));\npins.unpin('d');\nconst pairs: [string, string][] = [\n  ['Body with d pinned', body],\n  ['Selection shared', String(pins.isSelected('d'))],\n  ['Jump to the copy', 'row ' + jump.index + ', page ' + (jump.page + 1)],\n  ['Copy filtered out', String(missing.message)],\n  ['After unpin', pins.body(rows).map((r) => r.id + (r.ghost ? ' (copy)' : '')).join(', ')],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Pinned rows keep a copy in place\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A19-F33',
  title: 'Pinned rows keep a copy in place',
  description:
    'A pinned row leaves a disabled copy in the scrollable body, shares its selection and can be jumped to.',
  expectedBehavior:
    'The copy is read-only and shares selection, the jump scrolls to and highlights it, and unpinning removes it.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createPinnedGhosts',
      description:
        'Creates the pin controller with body, select and scrollToRowCopy.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = ['a', 'b', 'c', 'd'].map((id) => ({ id }));
    const pins = createPinnedGhosts<{ id: string }>();
    pins.pin('d');
    pins.select('d');
    const body = pins
      .body(rows)
      .map((r) => r.id + (r.ghost ? ' (copy)' : ''))
      .join(', ');
    const jump = pins.scrollToRowCopy('d', rows, 2);
    const missing = pins.scrollToRowCopy('d', rows.slice(0, 2));
    pins.unpin('d');
    const pairs: [string, string][] = [
      ['Body with d pinned', body],
      ['Selection shared', String(pins.isSelected('d'))],
      ['Jump to the copy', 'row ' + jump.index + ', page ' + (jump.page + 1)],
      ['Copy filtered out', String(missing.message)],
      [
        'After unpin',
        pins
          .body(rows)
          .map((r) => r.id + (r.ghost ? ' (copy)' : ''))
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
      label: 'Pinned rows keep a copy in place',
    });
    void demo;
  },
} satisfies Example;
