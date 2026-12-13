import { mountGridDemo } from './_demo/index.js';
import { createStore } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createStore } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const store = createStore(\n      [\n        { id: '1', status: 'open' },\n        { id: '2', status: 'done' },\n      ],\n      (r) => r.id,\n    );\n    const open = store.createView({ filter: (r) => r.status === 'open' });\n    const all = store.createView();\n    store.update('2', { status: 'open' });\n    const pairs: [string, string][] = [\n      ['Open view rows', String(open.rows().length)],\n      ['All view rows', String(all.rows().length)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Multiple views sharing one data store\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A26-F28',
  title: 'Multiple views sharing one data store',
  description:
    'Several grids or boards bind to one store so edits, additions and removals show in all views while each keeps its own filter and selection.',
  expectedBehavior:
    'An edit in one view appears in the others and filters stay independent.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createStore',
      description:
        'Creates a shared record store with change events and live views.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const store = createStore(
      [
        { id: '1', status: 'open' },
        { id: '2', status: 'done' },
      ],
      (r) => r.id,
    );
    const open = store.createView({ filter: (r) => r.status === 'open' });
    const all = store.createView();
    store.update('2', { status: 'open' });
    const pairs: [string, string][] = [
      ['Open view rows', String(open.rows().length)],
      ['All view rows', String(all.rows().length)],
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
      label: 'Multiple views sharing one data store',
    });
    void demo;
  },
} satisfies Example;
