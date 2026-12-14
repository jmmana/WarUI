import { mountGridDemo } from './_demo/index.js';
import { GridPinnedPanes } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridPinnedPanes } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const p = new GridPinnedPanes([{ id: 'Id', width: 80, pinned: 'left' }, { id: 'Name', width: 200 }, { id: 'Notes', width: 520, pinned: 'right' }], 0.3);\n    p.pinColumn('Name', 'left');\n    const w = p.paneWidths(1000);\n    const pairs: [string, string][] = [\n      ['Left pane', p.panes().left.map((c) => c.id).join(', ')],\n      ['Left width', String(w.left)],\n      ['Right width (capped)', String(w.right)],\n      ['Right overflow', String(w.rightOverflow)],\n      ['Center width', String(w.center)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Pinned left and right columns\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F09',
  title: 'Pinned left and right columns',
  description:
    'Pinned panes are capped by a width ratio and pin changes apply at runtime.',
  expectedBehavior:
    'Right pane is capped at 30 percent and flagged as overflowing.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridPinnedPanes',
      description:
        'Splits columns into panes, caps pinned widths and supports runtime pin changes.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const p = new GridPinnedPanes(
      [
        { id: 'Id', width: 80, pinned: 'left' },
        { id: 'Name', width: 200 },
        { id: 'Notes', width: 520, pinned: 'right' },
      ],
      0.3,
    );
    p.pinColumn('Name', 'left');
    const w = p.paneWidths(1000);
    const pairs: [string, string][] = [
      [
        'Left pane',
        p
          .panes()
          .left.map((c) => c.id)
          .join(', '),
      ],
      ['Left width', String(w.left)],
      ['Right width (capped)', String(w.right)],
      ['Right overflow', String(w.rightOverflow)],
      ['Center width', String(w.center)],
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
      label: 'Pinned left and right columns',
    });
    void demo;
  },
} satisfies Example;
