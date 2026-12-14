import { mountGridDemo } from './_demo/index.js';
import { createAlwaysEditing } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createAlwaysEditing } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst data: Record<string, number> = {};\nconst editing = createAlwaysEditing({\n  rowCount: 10000,\n  buffer: 2,\n  commitOn: 'change',\n  getRowId: (i) => 'r' + i,\n  getValue: (id) => data[id] ?? 0,\n  commit: (id, _col, value) => { data[id] = Number(value); },\n  validate: (_col, value) => (Number(value) < 0 ? 'Must be positive' : null),\n  isReadOnly: (id) => id === 'r2',\n});\nconst slots = editing.slots(100, 109, ['qty']);\nconst error = editing.input('r101', 'qty', -1);\nediting.input('r101', 'qty', 7);\nconst pairs: [string, string][] = [\n  ['Editors for 10,000 rows', String(slots.length)],\n  ['Invalid input', String(error)],\n  ['Committed value r101', String(data['r101'])],\n  ['Read-only r2', String(editing.slots(0, 3, ['qty']).find((s) => s.rowId === 'r2')?.readOnly)],\n  ['ArrowLeft in a text input', editing.keyAction('ArrowLeft', false, true)],\n  ['Ctrl+ArrowLeft', editing.keyAction('ArrowLeft', true, true)],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Always-on editing mode\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A14-F27',
  title: 'Always-on editing mode',
  description:
    'Every editable cell shows an editor, created only for rendered rows plus a buffer.',
  expectedBehavior:
    'Only viewport editors exist, recycled editors show their row value, typing commits on change or blur, and read-only and validation rules still apply.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createAlwaysEditing',
      description:
        'Creates editor slots for the viewport with commitOn change or blur.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const data: Record<string, number> = {};
    const editing = createAlwaysEditing({
      rowCount: 10000,
      buffer: 2,
      commitOn: 'change',
      getRowId: (i) => 'r' + i,
      getValue: (id) => data[id] ?? 0,
      commit: (id, _col, value) => {
        data[id] = Number(value);
      },
      validate: (_col, value) =>
        Number(value) < 0 ? 'Must be positive' : null,
      isReadOnly: (id) => id === 'r2',
    });
    const slots = editing.slots(100, 109, ['qty']);
    const error = editing.input('r101', 'qty', -1);
    editing.input('r101', 'qty', 7);
    const pairs: [string, string][] = [
      ['Editors for 10,000 rows', String(slots.length)],
      ['Invalid input', String(error)],
      ['Committed value r101', String(data['r101'])],
      [
        'Read-only r2',
        String(
          editing.slots(0, 3, ['qty']).find((s) => s.rowId === 'r2')?.readOnly,
        ),
      ],
      [
        'ArrowLeft in a text input',
        editing.keyAction('ArrowLeft', false, true),
      ],
      ['Ctrl+ArrowLeft', editing.keyAction('ArrowLeft', true, true)],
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
      label: 'Always-on editing mode',
    });
    void demo;
  },
} satisfies Example;
