import { createCellEditing, createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const source = `const editing = createCellEditing(grid, {
  editMode: 'cell',
  columns: [{ id: 'name', editable: true }],
  onCellValueChanged: (event) => console.log(event),
});
editing.startEditing('1', 'name');
editing.stopEditing();`;

interface Product {
  id: number;
  name: string;
  sku: string;
  stock: number;
}

export default {
  featureId: 'GRID-A14-F01',
  title: 'Inline cell editing basics',
  description: 'Edit one cell in place, then commit or cancel the change.',
  expectedBehavior:
    'Double-click, Enter or F2 opens an editor. Enter or blur commits and logs onCellValueChanged. Escape restores the value. SKU never opens an editor.',
  controls: [
    {
      name: 'editableName',
      label: 'Name editable',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'editableSku',
      label: 'SKU editable',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'editableStock',
      label: 'Stock editable',
      type: 'checkbox',
      default: true,
    },
  ],
  api: [
    {
      kind: 'Method',
      name: 'startEditing',
      description: 'Opens an editor in a cell.',
    },
    {
      kind: 'Method',
      name: 'stopEditing',
      description: 'Commits or cancels the edit.',
    },
    {
      kind: 'Method',
      name: 'isEditing',
      description: 'True while an editor is open.',
    },
    {
      kind: 'Method',
      name: 'getEditingCell',
      description: 'The cell being edited.',
    },
    {
      kind: 'Event',
      name: 'onCellValueChanged',
      description: 'Fires when a committed value differs.',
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
    const headers = { name: 'Name', sku: 'SKU', stock: 'Stock' } as const;
    const ids = ['name', 'sku', 'stock'] as const;
    const api = createGrid<Product>({
      batching: 'sync',
      rows: Array.from({ length: 20 }, (_, i) => ({
        id: i + 1,
        name: `Product ${i + 1}`,
        sku: `SKU-${String(i + 1).padStart(3, '0')}`,
        stock: i % 10,
      })),
      columns: ids.map((id) => ({ id, field: id, header: headers[id] })),
      getRowId: (r) => r.id,
    });
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Edit status');
    const log = doc.createElement('ul');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-label', 'Event log');
    const gridEl = doc.createElement('div');
    gridEl.setAttribute('role', 'grid');
    gridEl.setAttribute('aria-label', 'Products');
    const focus = { row: 0, col: 0 };
    const editing = createCellEditing(api, {
      editMode: 'cell',
      columns: [
        { id: 'name', editable: values.editableName === true },
        { id: 'sku', editable: values.editableSku === true },
        { id: 'stock', editable: values.editableStock === true },
      ],
      onCellValueChanged(e) {
        const item = doc.createElement('li');
        item.textContent = `onCellValueChanged row ${e.rowId} ${e.columnId}: ${JSON.stringify(e.oldValue)} -> ${JSON.stringify(e.newValue)}`;
        log.append(item);
      },
    });
    const rowId = (r: number) => String(api.getVisibleRows()[r]?.id ?? '');
    const focusTarget = () => {
      const el =
        gridEl.querySelector<HTMLElement>('input') ??
        gridEl.querySelector<HTMLElement>('[role=gridcell][tabindex="0"]');
      el?.focus();
      if (el instanceof HTMLInputElement) el.select();
    };
    const paint = () => {
      const edit = editing.getEditingCell();
      const head = doc.createElement('div');
      head.setAttribute('role', 'row');
      for (const id of ids) {
        const h = doc.createElement('span');
        h.setAttribute('role', 'columnheader');
        h.textContent = headers[id];
        head.append(h, ' ');
      }
      const body = api.getVisibleRows().map((row, r) => {
        const line = doc.createElement('div');
        line.setAttribute('role', 'row');
        ids.forEach((id, c) => {
          const cell = doc.createElement('span');
          cell.setAttribute('role', 'gridcell');
          cell.tabIndex = focus.row === r && focus.col === c ? 0 : -1;
          cell.style.display = 'inline-block';
          cell.style.minWidth = '8rem';
          if (edit && edit.rowId === String(row.id) && edit.columnId === id) {
            const input = doc.createElement('input');
            input.value = edit.value;
            input.setAttribute(
              'aria-label',
              editing.getEditorLabel(edit.rowId, id),
            );
            input.addEventListener('input', () =>
              editing.setEditorValue(input.value),
            );
            input.addEventListener('keydown', (ev) => {
              if (ev.key === 'Enter') {
                ev.preventDefault();
                finish(false);
              } else if (ev.key === 'Escape') {
                ev.preventDefault();
                finish(true);
              }
            });
            input.addEventListener('blur', () => {
              if (editing.isEditing()) {
                editing.stopEditing(false);
                paint();
              }
            });
            cell.append(input);
          } else {
            cell.textContent = String(row[id]);
            cell.addEventListener('click', () => {
              focus.row = r;
              focus.col = c;
            });
            cell.addEventListener('dblclick', () => begin(r, c));
            cell.addEventListener('keydown', (ev) => {
              if (ev.key === 'Enter' || ev.key === 'F2') {
                ev.preventDefault();
                begin(r, c);
              }
            });
          }
          line.append(cell, ' ');
        });
        return line;
      });
      gridEl.replaceChildren(head, ...body);
    };
    const begin = (r: number, c: number) => {
      focus.row = r;
      focus.col = c;
      const id = ids[c] as (typeof ids)[number];
      if (editing.startEditing(rowId(r), id)) {
        status.textContent = `Editing ${headers[id]}`;
        paint();
        focusTarget();
      }
    };
    const finish = (cancel: boolean) => {
      editing.stopEditing(cancel);
      paint();
      focusTarget();
    };
    paint();
    const focused = () => ({ r: focus.row, c: focus.col });
    target.append(
      action(doc, 'Start editing focused cell', () => {
        const { r, c } = focused();
        begin(r, c);
      }),
      action(doc, 'Stop editing (commit)', () => finish(false)),
      action(doc, 'Stop editing (cancel)', () => finish(true)),
      status,
      gridEl,
      log,
    );
  },
} satisfies Example;
