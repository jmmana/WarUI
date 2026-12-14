import { mountGridDemo } from './_demo/index.js';
import { createConflictResolver } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createConflictResolver } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const edit = {\n      rowId: 'r1',\n      base: { qty: 1, note: 'a' },\n      changes: { qty: 5, note: 'b' },\n    };\n    const server = { row: { qty: 9, note: 'a' } };\n    const merged = createConflictResolver({ policy: 'field-merge' }).replay(edit, server);\n    const manual = createConflictResolver({ policy: 'manual' });\n    manual.replay(edit, server);\n    const pairs: [string, string][] = [\n      ['field-merge keeps', Object.keys(merged ?? {}).join(', ')],\n      ['manual pending conflicts', String(manual.pending().length)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Offline conflict resolution\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A26-F25',
  title: 'Offline conflict resolution',
  description:
    'Replayed edits are checked against the server row and resolved by policy: client-wins, server-wins, field-merge or manual.',
  expectedBehavior:
    'Automatic policies resolve and log each conflict and the manual policy keeps it pending until fields are chosen.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createConflictResolver',
      description:
        'Creates a resolver with replay, pending and resolveConflict for a chosen policy.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const edit = {
      rowId: 'r1',
      base: { qty: 1, note: 'a' },
      changes: { qty: 5, note: 'b' },
    };
    const server = { row: { qty: 9, note: 'a' } };
    const merged = createConflictResolver({ policy: 'field-merge' }).replay(
      edit,
      server,
    );
    const manual = createConflictResolver({ policy: 'manual' });
    manual.replay(edit, server);
    const pairs: [string, string][] = [
      ['field-merge keeps', Object.keys(merged ?? {}).join(', ')],
      ['manual pending conflicts', String(manual.pending().length)],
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
      label: 'Offline conflict resolution',
    });
    void demo;
  },
} satisfies Example;
