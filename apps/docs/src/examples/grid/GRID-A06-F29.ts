import { mountGridDemo } from './_demo/index.js';
import {
  gridShowThumb,
  gridDragScrolls,
  gridChangeScrollbarMode,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridShowThumb, gridDragScrolls, gridChangeScrollbarMode } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const always = { visibility: 'always' as const, scrollByContent: true, scrollByThumb: true };\n    const thumbOnly = gridChangeScrollbarMode(always, { scrollByContent: false }, { row: 40, col: 3 });\n    const pairs: [string, string][] = [\n      ['Always, overflowing', String(gridShowThumb(always, true))],\n      ['Auto, not hovering', String(gridShowThumb({ ...always, visibility: 'auto' }, true))],\n      ['Thumb-only: content drag', String(gridDragScrolls(thumbOnly.policy, 'content'))],\n      ['Thumb-only: thumb drag', String(gridDragScrolls(thumbOnly.policy, 'thumb'))],\n      ['First visible kept', 'row ' + thumbOnly.firstVisible.row + ', col ' + thumbOnly.firstVisible.col],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Scrollbar visibility and drag policies\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F29',
  title: 'Scrollbar visibility and drag policies',
  description:
    'Policies decide when the thumb shows and which surface can drag.',
  expectedBehavior:
    'Thumb-only mode ignores content drags; changing mode keeps the first visible cell.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridShowThumb',
      description: 'Whether a thumb is shown for the given overflow.',
    },
    {
      kind: 'Function',
      name: 'gridDragScrolls',
      description:
        'Whether a drag on the given surface scrolls, per policy (thumb-only ignores content drag).',
    },
    {
      kind: 'Function',
      name: 'gridChangeScrollbarMode',
      description: 'Changing mode keeps the first visible row and column.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const always = {
      visibility: 'always' as const,
      scrollByContent: true,
      scrollByThumb: true,
    };
    const thumbOnly = gridChangeScrollbarMode(
      always,
      { scrollByContent: false },
      { row: 40, col: 3 },
    );
    const pairs: [string, string][] = [
      ['Always, overflowing', String(gridShowThumb(always, true))],
      [
        'Auto, not hovering',
        String(gridShowThumb({ ...always, visibility: 'auto' }, true)),
      ],
      [
        'Thumb-only: content drag',
        String(gridDragScrolls(thumbOnly.policy, 'content')),
      ],
      [
        'Thumb-only: thumb drag',
        String(gridDragScrolls(thumbOnly.policy, 'thumb')),
      ],
      [
        'First visible kept',
        'row ' +
          thumbOnly.firstVisible.row +
          ', col ' +
          thumbOnly.firstVisible.col,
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
      label: 'Scrollbar visibility and drag policies',
    });
    void demo;
  },
} satisfies Example;
