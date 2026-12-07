import { createBooleanColumn } from '@warlockcode/warui-core';
import type { ColumnDef } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface User {
  id: number;
  name: string;
  active: unknown;
  verified: unknown;
}

const source = `import { createBooleanColumn } from '@warlockcode/warui-core';

const verified = createBooleanColumn({
  type: 'boolean',
  booleanDisplay: 'checkbox',
  nullLabel: 'Unverified',
  editable: true,
  allowNull: true,
  onCellValueChange: (event) => save(event),
});
verified.renderCell(cell, row.verified, { rowId: row.id, name: 'Verified' });
`;

export default {
  featureId: 'GRID-A07-F07',
  title: 'Boolean column type',
  description:
    'Boolean values as an icon, a checkbox or text, with a distinct tri-state null and one-click toggling.',
  expectedBehavior:
    'The display switches between modes. In editable checkbox mode, Space or a click toggles the selected user. With null allowed, the cycle is true, false, null.',
  status: 'experimental',
  controls: [
    {
      name: 'booleanDisplay',
      label: 'Display',
      type: 'select',
      default: 'checkbox',
      options: [
        { value: 'icon', label: 'Icon' },
        { value: 'checkbox', label: 'Checkbox' },
        { value: 'text', label: 'Text' },
      ],
    },
    { name: 'trueLabel', label: 'True label', type: 'text', default: 'Yes' },
    { name: 'falseLabel', label: 'False label', type: 'text', default: 'No' },
    {
      name: 'nullLabel',
      label: 'Null label',
      type: 'text',
      default: 'Unknown',
    },
    { name: 'editable', label: 'Editable', type: 'checkbox', default: true },
    {
      name: 'allowNull',
      label: 'Allow null in edit cycle',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'coerce',
      label: 'Coerce values',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    {
      kind: 'Method',
      name: 'createBooleanColumn',
      description: 'Creates the boolean column type controller.',
    },
    {
      kind: 'Option',
      name: 'booleanDisplay',
      type: "'icon' | 'checkbox' | 'text'",
      description: 'How the value is shown.',
    },
    {
      kind: 'Option',
      name: 'trueLabel / falseLabel / nullLabel',
      type: 'string',
      description: 'Text labels of the three states.',
    },
    {
      kind: 'Option',
      name: 'coerce',
      type: 'boolean',
      description:
        "Reads 'true', 'false', 1 and 0. Otherwise they are invalid.",
    },
    {
      kind: 'Option',
      name: 'editable',
      type: 'boolean',
      description: 'Enables Space and click toggling.',
    },
    {
      kind: 'Event',
      name: 'onCellValueChange',
      description: 'Fires once per activation.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const display = (['icon', 'checkbox', 'text'] as const).find(
      (d) => d === values.booleanDisplay,
    );
    let changes = 0;
    let last = '';
    const result: { current?: HTMLOutputElement } = {};
    const report = (event: {
      columnId: string;
      oldValue: unknown;
      newValue: unknown;
    }) => {
      changes++;
      last = ` Last: ${event.columnId} ${String(event.oldValue)} → ${String(event.newValue)}.`;
      if (result.current)
        result.current.value = `Change events: ${changes}.${last}`;
    };
    const make = (columnId: string) =>
      createBooleanColumn({
        type: 'boolean',
        booleanDisplay: display ?? 'checkbox',
        trueLabel: String(values.trueLabel),
        falseLabel: String(values.falseLabel),
        nullLabel: String(values.nullLabel),
        coerce: values.coerce === true,
        editable: values.editable === true,
        allowNull: values.allowNull === true,
        isRowEditable: (id) => id !== '3',
        columnId,
        onCellValueChange: report,
      });
    const cols = { active: make('active'), verified: make('verified') };
    const rows: User[] = [
      { id: 1, name: 'Ada Lovelace', active: true, verified: null },
      { id: 2, name: 'Grace Hopper', active: false, verified: true },
      { id: 3, name: 'Linus (locked)', active: 'false', verified: 1 },
      { id: 4, name: 'Alan Turing', active: 0, verified: false },
      { id: 5, name: 'Edsger Dijkstra', active: true, verified: 'yes' },
    ];
    const columns: ColumnDef<User>[] = [
      { id: 'id', header: 'Id', field: 'id', width: 64 },
      { id: 'name', header: 'Name', field: 'name', width: 190 },
      {
        id: 'active',
        header: 'Active',
        valueGetter: (row) => cols.active.getDisplay(row.active).text,
        width: 130,
      },
      {
        id: 'verified',
        header: 'Verified',
        valueGetter: (row) => cols.verified.getDisplay(row.verified).text,
        width: 150,
      },
    ];
    const demo = mountGridDemo<User>(target, {
      label: 'Users',
      data: rows,
      columns,
      editable: [],
      height: 260,
      gridOptions: {
        getRowId: (row) => String(row.id),
        defaultColDef: { sortable: true },
      },
    });
    const grid = demo.grid;
    const out = demo.output('Toggle result', 'Change events: 0', 'Result');
    result.current = out;

    const box = demo.box('Selected user');
    const who = doc.createElement('p');
    box.append(who);
    const keys = ['active', 'verified'] as const;
    const names = { active: 'Active', verified: 'Verified' };
    const hosts = {} as Record<(typeof keys)[number], HTMLElement>;
    for (const key of keys) {
      const row = doc.createElement('div');
      const label = doc.createElement('span');
      label.textContent = `${names[key]} `;
      const host = doc.createElement('span');
      host.style.display = 'inline-block';
      host.style.minWidth = '4rem';
      hosts[key] = host;
      row.append(label, host);
      box.append(row);
    }
    const selected = (): User | undefined => {
      const id = grid.getState().selection.rowIds[0];
      return id === undefined ? undefined : grid.getRowNode(id)?.data;
    };
    const paint = () => {
      const user = selected();
      who.textContent = user ? user.name : 'Select a row in the grid.';
      for (const key of keys) {
        hosts[key].hidden = !user;
        if (user)
          cols[key].renderCell(hosts[key], user[key], {
            rowId: String(user.id),
            name: names[key],
          });
      }
    };
    const apply = (
      key: (typeof keys)[number],
      user: User,
      next: boolean | null | undefined,
    ) => {
      if (next === undefined) return;
      grid.setRows(
        grid
          .getState()
          .rows.map((r) => (r === user ? { ...r, [key]: next } : r)),
      );
      demo.refresh();
      paint();
    };
    for (const key of keys) {
      hosts[key].addEventListener('click', () => {
        const user = selected();
        if (user)
          apply(
            key,
            user,
            cols[key].toggle(String(user.id), user[key]).newValue,
          );
      });
      hosts[key].addEventListener('keydown', (event) => {
        const user = selected();
        if (!user) return;
        const done = cols[key].handleKey(event, String(user.id), user[key]);
        if (done) apply(key, user, done.newValue);
      });
    }
    grid.subscribe((s) => s.selection.rowIds, paint);
    grid.setSelection(['1']);
    paint();
  },
} satisfies Example;
