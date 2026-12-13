import { mountGridDemo } from './_demo/index.js';
import { gridScrollLeftForColumn } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridScrollLeftForColumn } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const c = { id: 'Notes', left: 900, width: 150 };\n    const wide = { id: 'Wide', left: 1200, width: 700 };\n    let err = '';\n    try { gridScrollLeftForColumn({ ...c, hidden: true }, { scrollLeft: 0, centerWidth: 500 }); } catch (e) { err = (e as Error).message; }\n    const pairs: [string, string][] = [\n      ['start', String(gridScrollLeftForColumn(c, { scrollLeft: 0, centerWidth: 500, align: 'start' }))],\n      ['end', String(gridScrollLeftForColumn(c, { scrollLeft: 0, centerWidth: 500, align: 'end' }))],\n      ['Wider than pane', String(gridScrollLeftForColumn(wide, { scrollLeft: 0, centerWidth: 500, align: 'end' }))],\n      ['Hidden', err],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"scrollToColumn with pinned awareness\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F14',
  title: 'scrollToColumn with pinned awareness',
  description: 'Alignment is computed against the center pane only.',
  expectedBehavior:
    'Wide columns align their start edge; hidden columns throw.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridScrollLeftForColumn',
      description:
        'Target scrollLeft for a center-pane column. Pinned panes are excluded; RTL mirrors logical start/end.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const c = { id: 'Notes', left: 900, width: 150 };
    const wide = { id: 'Wide', left: 1200, width: 700 };
    let err = '';
    try {
      gridScrollLeftForColumn(
        { ...c, hidden: true },
        { scrollLeft: 0, centerWidth: 500 },
      );
    } catch (e) {
      err = (e as Error).message;
    }
    const pairs: [string, string][] = [
      [
        'start',
        String(
          gridScrollLeftForColumn(c, {
            scrollLeft: 0,
            centerWidth: 500,
            align: 'start',
          }),
        ),
      ],
      [
        'end',
        String(
          gridScrollLeftForColumn(c, {
            scrollLeft: 0,
            centerWidth: 500,
            align: 'end',
          }),
        ),
      ],
      [
        'Wider than pane',
        String(
          gridScrollLeftForColumn(wide, {
            scrollLeft: 0,
            centerWidth: 500,
            align: 'end',
          }),
        ),
      ],
      ['Hidden', err],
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
      label: 'scrollToColumn with pinned awareness',
    });
    void demo;
  },
} satisfies Example;
