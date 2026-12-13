import { mountGridDemo } from './_demo/index.js';
import { createGridKanban } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridKanban } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const rows = [{ task: 'Write docs', status: 'todo' }, { task: 'Fix bug', status: 'doing' }, { task: 'Ship', status: 'todo' }];\n    const k = createGridKanban(rows, { columnField: 'status', columns: ['todo', 'doing', 'done'], wipLimits: { doing: 1 } });\n    const blocked = k.moveCard(0, 'doing');\n    const ok = k.moveCard(0, 'done');\n    const pairs: [string, string][] = [\n      ['Move into full \"doing\"', blocked.reason ?? 'ok'],\n      ['Move to \"done\"', String(ok.ok)],\n      ['Board', k.getBoard().map((c) => `${c.column}:${c.cards.length}`).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Kanban board over records\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-X-F13',
  title: 'Kanban board over records',
  description: 'Cards group by a status field with WIP limits and move rules.',
  expectedBehavior: 'A move into a full column is refused.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridKanban',
      description:
        'Kanban over grid records: cards group by a field, WIP limits and canMove gate drops.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = [
      { task: 'Write docs', status: 'todo' },
      { task: 'Fix bug', status: 'doing' },
      { task: 'Ship', status: 'todo' },
    ];
    const k = createGridKanban(rows, {
      columnField: 'status',
      columns: ['todo', 'doing', 'done'],
      wipLimits: { doing: 1 },
    });
    const blocked = k.moveCard(0, 'doing');
    const ok = k.moveCard(0, 'done');
    const pairs: [string, string][] = [
      ['Move into full "doing"', blocked.reason ?? 'ok'],
      ['Move to "done"', String(ok.ok)],
      [
        'Board',
        k
          .getBoard()
          .map((c) => `${c.column}:${c.cards.length}`)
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
      label: 'Kanban board over records',
    });
    void demo;
  },
} satisfies Example;
