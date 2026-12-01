import {
  createChangeTracking,
  createGrid,
  type DeletedRowDisplay,
  type DirtyIndicatorStyle,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

interface Item {
  id: number;
  name: string;
  qty: number;
}

const source = `const tracker = createChangeTracking(grid, { getRowId: (row) => row.id });
tracker.updateRow('1', { name: 'Changed' });
tracker.getPendingChanges();
tracker.rollbackTransaction();`;

export default {
  featureId: 'GRID-A15-F13',
  title: 'Change tracking and batch transactions',
  description:
    'Track added, updated and deleted rows with original values, then commit or discard them together.',
  expectedBehavior:
    'Edits mark cells as dirty and the badge counts changed rows. Rollback restores the original values exactly. Editing a value back to its original clears the dirty state.',
  controls: [
    {
      name: 'indicator',
      label: 'Dirty indicator style',
      type: 'select',
      default: 'background',
      options: [
        { value: 'background', label: 'Background' },
        { value: 'marker', label: 'Marker' },
        { value: 'border', label: 'Border' },
      ],
    },
    {
      name: 'deleted',
      label: 'Deleted rows',
      type: 'select',
      default: 'strikethrough',
      options: [
        { value: 'strikethrough', label: 'Strikethrough' },
        { value: 'hidden', label: 'Hidden' },
      ],
    },
  ],
  api: [
    {
      kind: 'Method',
      name: 'getPendingChanges',
      description: 'Added, updated and deleted rows with original values.',
    },
    {
      kind: 'Method',
      name: 'commitTransaction',
      description: 'Accepts all changes as the new baseline.',
    },
    {
      kind: 'Method',
      name: 'rollbackTransaction',
      description: 'Restores values, order and deleted rows.',
    },
    {
      kind: 'Method',
      name: 'getRowChangeState',
      description: 'added, updated, deleted or unchanged.',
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
    const api = createGrid<Item>({
      batching: 'sync',
      rows: Array.from({ length: 20 }, (_, i) => ({
        id: i + 1,
        name: `Item ${i + 1}`,
        qty: i + 1,
      })),
      columns: [
        { id: 'name', field: 'name' },
        { id: 'qty', field: 'qty' },
      ],
      getRowId: (r) => r.id,
    });
    const indicator = String(values.indicator) as DirtyIndicatorStyle;
    const badge = doc.createElement('p');
    badge.setAttribute('role', 'status');
    badge.setAttribute('aria-label', 'Change count');
    const table = doc.createElement('table');
    table.setAttribute('aria-label', 'Items');
    const head = table.createTHead().insertRow();
    for (const label of ['Name', 'Quantity', 'Actions']) {
      const th = doc.createElement('th');
      th.scope = 'col';
      th.textContent = label;
      head.append(th);
    }
    const body = table.createTBody();
    let nextId = 21;
    const tracker = createChangeTracking(api, {
      getRowId: (r) => r.id,
      dirtyIndicator: indicator,
      deletedRows: String(values.deleted) as DeletedRowDisplay,
      onChange: () => paint(),
    });
    function mark(cell: HTMLElement, id: string, field: string) {
      const aria = tracker.getCellAria(id, field);
      if (!aria.dirty) return;
      if (indicator === 'background') cell.style.background = '#fff3bf';
      else if (indicator === 'border') cell.style.outline = '2px solid #d97706';
      else {
        const dot = doc.createElement('span');
        dot.setAttribute('aria-hidden', 'true');
        dot.textContent = '● ';
        cell.prepend(dot);
      }
      const hidden = doc.createElement('span');
      hidden.textContent = aria.description;
      hidden.style.cssText =
        'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)';
      cell.append(hidden);
    }
    function paint() {
      body.replaceChildren();
      for (const row of api.getVisibleRows()) {
        const id = String(row.id);
        const state = tracker.getRowChangeState(id);
        const tr = body.insertRow();
        tr.dataset.state = state;
        if (state === 'deleted') tr.style.textDecoration = 'line-through';
        const fields: [keyof Item & string, string, string][] = [
          ['name', 'Name', 'text'],
          ['qty', 'Quantity', 'number'],
        ];
        for (const [field, label, type] of fields) {
          const cell = tr.insertCell();
          const input = doc.createElement('input');
          input.type = type;
          input.value = String(row[field]);
          input.disabled = state === 'deleted';
          input.setAttribute('aria-label', `${label} row ${id}`);
          input.addEventListener('change', () => {
            tracker.updateRow(id, {
              [field]: field === 'qty' ? Number(input.value) : input.value,
            });
          });
          cell.append(input);
          mark(cell, id, field);
        }
        const actions = tr.insertCell();
        const del = doc.createElement('button');
        del.type = 'button';
        del.textContent = 'Delete';
        del.disabled = state === 'deleted';
        del.setAttribute('aria-label', `Delete row ${id}`);
        del.addEventListener('click', () => tracker.deleteRow(id));
        actions.append(del);
      }
      badge.textContent = `Changes: ${tracker.getChangeCount()}`;
    }
    const button = (label: string, run: () => void) => {
      const b = doc.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.addEventListener('click', run);
      return b;
    };
    paint();
    target.append(
      badge,
      button('Add row', () => {
        const id = nextId++;
        tracker.addRow({ id, name: `New ${id}`, qty: 0 });
      }),
      button('Discard all', () => tracker.rollbackTransaction()),
      button('Commit', () => {
        tracker.commitTransaction();
      }),
      table,
    );
  },
} satisfies Example;
