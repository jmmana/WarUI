import { createRowDelete, type RowDelete } from '@warlockcode/warui-core';
import type { ColumnDef } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Contact {
  id: number;
  name: string;
  email: string;
  city: string;
}

const people = [
  ['Ada Lopez', 'Madrid'],
  ['Ben Carter', 'Leeds'],
  ['Chen Wei', 'Shanghai'],
  ['Dana Fox', 'Austin'],
  ['Eli Stone', 'Oslo'],
  ['Fatima Noor', 'Cairo'],
  ['Gus Miller', 'Denver'],
  ['Hana Sato', 'Osaka'],
];
const contacts: Contact[] = people.map(([name, city], i) => ({
  id: i + 1,
  name: name as string,
  email: `${(name as string).split(' ')[0]?.toLowerCase()}@example.com`,
  city: city as string,
}));

const source = `const rowDelete = createRowDelete(api, {
  softDelete: true,
  confirmDelete: ({ count }) => askUser(count),
  onBeforeRowsDelete: (event) => { if (locked) event.cancel(); },
  onRowsDeleted: (event) => announce(event.rowIds.length),
});
await rowDelete.deleteRows(api.getState().selection.rowIds);
rowDelete.undoDelete();`;

export default {
  featureId: 'GRID-A14-F23',
  title: 'Row delete',
  description:
    'Delete rows with an optional confirmation, soft-delete marking and undo.',
  expectedBehavior:
    'With soft delete, rows are marked as deleted until the changes are saved, and Undo restores them. Immediate delete removes the rows, and Undo works until the timeout ends.',
  controls: [
    {
      name: 'confirm',
      label: 'Confirmation dialog',
      type: 'checkbox',
      default: false,
    },
    { name: 'soft', label: 'Soft delete', type: 'checkbox', default: true },
    {
      name: 'deleteKey',
      label: 'Delete key shortcut',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'timeout',
      label: 'Undo timeout (seconds)',
      type: 'number',
      default: 8,
      min: 0,
      max: 30,
    },
  ],
  api: [
    {
      kind: 'Method',
      name: 'deleteRows',
      description: 'Deletes rows by id, with veto and confirmation.',
    },
    {
      kind: 'Method',
      name: 'undoDelete',
      description: 'Restores the latest delete at the original positions.',
    },
    {
      kind: 'Option',
      name: 'softDelete',
      description: 'Marks rows instead of removing them.',
    },
    {
      kind: 'Option',
      name: 'deleteKey',
      description: 'Key that deletes the selection.',
    },
    {
      kind: 'Option',
      name: 'confirmDelete',
      description: 'Asks for confirmation before deleting.',
    },
    {
      kind: 'Event',
      name: 'onBeforeRowsDelete',
      description: 'Can cancel the delete.',
    },
    {
      kind: 'Event',
      name: 'onRowsDeleted',
      description: 'Fires after rows are deleted.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    let rowDelete: RowDelete<Contact> | undefined;
    const columns: ColumnDef<Contact>[] = [
      { id: 'id', field: 'id', header: 'Id', width: 80 },
      {
        id: 'name',
        field: 'name',
        header: 'Name',
        width: 220,
        valueFormatter: (value, row) =>
          rowDelete?.isDeleted(String(row.id))
            ? `Deleted: ${String(value)}`
            : String(value),
      },
      { id: 'email', field: 'email', header: 'Email', width: 220 },
      { id: 'city', field: 'city', header: 'City', width: 140 },
    ];
    const demo = mountGridDemo<Contact>(target, {
      label: 'Contacts',
      height: 320,
      data: contacts,
      columns,
      gridOptions: {
        getRowId: (row) => String(row.id),
        defaultColDef: { sortable: true },
      },
      editable: [],
    });
    const announcement = demo.output(
      'Delete announcement',
      'No rows deleted',
      'Deletion',
    );
    const changes = demo.code('Pending delete changes', '[]');
    const update = () => {
      changes.textContent = JSON.stringify(
        (rowDelete?.getChanges() ?? []).map((c) => ({
          rowId: c.rowId,
          type: c.type,
        })),
        null,
        2,
      );
      demo.refresh();
    };
    const confirmDelete = ({ count }: { count: number }) =>
      new Promise<boolean>((resolve) => {
        const dialog = doc.createElement('dialog');
        dialog.setAttribute('aria-label', 'Confirm delete');
        dialog.style.cssText =
          'background:var(--war-color-surface,#fff);color:var(--war-color-on-surface,#111);border:1px solid var(--war-color-border,#888);border-radius:8px;padding:16px';
        const text = doc.createElement('p');
        text.textContent = `Delete ${count} row${count === 1 ? '' : 's'}?`;
        const cancel = doc.createElement('button');
        cancel.type = 'button';
        cancel.className = 'wgd-btn';
        cancel.textContent = 'Cancel';
        const ok = doc.createElement('button');
        ok.type = 'button';
        ok.className = 'wgd-btn';
        ok.textContent = 'Delete';
        cancel.addEventListener('click', () => dialog.close('cancel'));
        ok.addEventListener('click', () => dialog.close('ok'));
        dialog.addEventListener('close', () => {
          dialog.remove();
          resolve(dialog.returnValue === 'ok');
        });
        dialog.append(text, cancel, ok);
        target.append(dialog);
        dialog.showModal();
        cancel.focus();
      });
    rowDelete = createRowDelete<Contact>(demo.grid, {
      softDelete: values.soft === true,
      deleteKey: values.deleteKey === true ? 'Delete' : false,
      undoTimeoutMs: Math.max(0, Number(values.timeout) || 0) * 1000,
      ...(values.confirm === true && { confirmDelete }),
      onAnnounce(text) {
        announcement.value = text;
        update();
      },
      onRowsRestored: update,
    });
    demo.grid.subscribe((s) => s.version, update);
    demo.button(
      'Delete selected',
      () => {
        void rowDelete?.deleteRows(demo.grid.getState().selection.rowIds);
      },
      { primary: true },
    );
    demo.button('Undo delete', () => {
      rowDelete?.undoDelete();
    });
    demo.button('Accept changes', () => {
      rowDelete?.acceptDeletes();
      update();
    });
    demo.root.addEventListener('keydown', (event) => {
      const el = event.target as HTMLElement;
      if (!el.closest('[role=grid]')) return;
      const inEditor =
        el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement;
      if (rowDelete?.handleKeydown({ key: event.key, inEditor }))
        event.preventDefault();
    });
    update();
  },
} satisfies Example;
