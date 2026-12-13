import { mountGridDemo } from './_demo/index.js';
import { createGridEditApi } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridEditApi } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const store: Record<string, unknown> = { 'r1:qty': 1 };\n    const events: string[] = [];\n    const api = createGridEditApi((r, c) => store[`${r}:${c}`], (r, c, v) => (store[`${r}:${c}`] = v), (n) => events.push(n));\n    api.startEdit('r1', 'qty');\n    api.commitEdit(5);\n    api.startEdit('r1', 'qty');\n    api.cancelEdit();\n    const pairs: [string, string][] = [\n      ['Stored value', String(store['r1:qty'])],\n      ['Events', events.join(', ')],\n      ['Still editing', String(api.isEditing())],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Edit API reference\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-UG-API-EDIT-F01',
  title: 'Edit API reference',
  description:
    'startEdit, commitEdit and cancelEdit raise events with old and new values.',
  expectedBehavior:
    'A commit reports both values and a cancel leaves the data alone.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridEditApi',
      description:
        'Edit API lifecycle: startEdit / commit / cancel with events carrying old and new values.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const store: Record<string, unknown> = { 'r1:qty': 1 };
    const events: string[] = [];
    const api = createGridEditApi(
      (r, c) => store[`${r}:${c}`],
      (r, c, v) => (store[`${r}:${c}`] = v),
      (n) => events.push(n),
    );
    api.startEdit('r1', 'qty');
    api.commitEdit(5);
    api.startEdit('r1', 'qty');
    api.cancelEdit();
    const pairs: [string, string][] = [
      ['Stored value', String(store['r1:qty'])],
      ['Events', events.join(', ')],
      ['Still editing', String(api.isEditing())],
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
      label: 'Edit API reference',
    });
    void demo;
  },
} satisfies Example;
