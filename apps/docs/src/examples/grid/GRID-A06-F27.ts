import { mountGridDemo } from './_demo/index.js';
import { GridPaneSplits } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, GridPaneSplits } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const s = new GridPaneSplits([{ id: 'a', name: 'Ada' }, { id: 'b', name: 'Linus' }]);\n    s.setSplit('both');\n    s.edit('a', 'name', 'Ada L.');\n    const moved = s.collapse('p1', { row: 'a', col: 'name' });\n    const pairs: [string, string][] = [\n      ['Panes', s.paneIds.join(', ')],\n      ['Pane 4 row a', String(s.view('p4')[0]?.name)],\n      ['Transactions', String(s.transactions)],\n      ['Focus after collapsing p1', moved ? moved.pane + ' / ' + moved.row + '.' + moved.col : 'none'],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"User-controlled pane splits\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A06-F27',
  title: 'User-controlled pane splits',
  description: 'Four panes view one data model; an edit in one shows in all.',
  expectedBehavior:
    'Editing Ada in pane 1 changes pane 4 in a single transaction.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'GridPaneSplits',
      description:
        'Up to four panes over ONE data model; edits write once and every pane reads the same rows.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s = new GridPaneSplits([
      { id: 'a', name: 'Ada' },
      { id: 'b', name: 'Linus' },
    ]);
    s.setSplit('both');
    s.edit('a', 'name', 'Ada L.');
    const moved = s.collapse('p1', { row: 'a', col: 'name' });
    const pairs: [string, string][] = [
      ['Panes', s.paneIds.join(', ')],
      ['Pane 4 row a', String(s.view('p4')[0]?.name)],
      ['Transactions', String(s.transactions)],
      [
        'Focus after collapsing p1',
        moved ? moved.pane + ' / ' + moved.row + '.' + moved.col : 'none',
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
      label: 'User-controlled pane splits',
    });
    void demo;
  },
} satisfies Example;
