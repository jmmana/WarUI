import {
  createGrid,
  createOverlay,
  createRowTransactions,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

interface Ticket {
  id: string;
  title: string;
}

const source = `const tx = createRowTransactions(api, { getRowId: (row) => row.id });
const { remove, missing } = tx.applyTransaction({ remove: [{ id: 'ticket-3' }] });`;

export default {
  featureId: 'GRID-A03-F18',
  title: 'Transaction: remove rows',
  description:
    'applyTransaction remove deletes rows by id from partial objects.',
  expectedBehavior:
    'Removed rows disappear. Selection excludes them. Focus moves to the nearest surviving row.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'applyTransaction',
      description: 'Removes rows and returns the removed nodes.',
    },
    {
      kind: 'Property',
      name: 'remove',
      description: 'Partial rows carrying the id.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const status = (label: string) => {
      const p = doc.createElement('p');
      p.setAttribute('role', 'status');
      p.setAttribute('aria-label', label);
      return p;
    };
    const count = status('Row count');
    const selection = status('Selection');
    const result = status('Transaction result');
    const announce = status('Announcement');
    announce.setAttribute('aria-live', 'polite');
    const overlayText = status('Overlay');
    const list = doc.createElement('div');
    list.setAttribute('role', 'region');
    list.setAttribute('aria-label', 'Tickets');
    list.style.cssText = 'height:200px;overflow:auto';
    const button = (label: string, run: () => void) => {
      const b = doc.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.addEventListener('click', run);
      return b;
    };
    const label = doc.createElement('label');
    const input = doc.createElement('input');
    input.type = 'text';
    input.value = 'ticket-100';
    label.append('Ids to remove ', input);

    const rows: Ticket[] = Array.from({ length: 200 }, (_, i) => ({
      id: `ticket-${i + 1}`,
      title: `Ticket ${i + 1}`,
    }));
    const grid = createGrid<Ticket>({
      batching: 'sync',
      development: false,
      rows,
      columns: [{ id: 'title', field: 'title' }],
      getRowId: (r) => r.id,
      focusRestoreOnRefresh: true,
    });
    const overlay = createOverlay(grid);
    const tx = createRowTransactions(grid, {
      getRowId: (r) => r.id,
      onRowsRemoved: (n) => {
        announce.textContent = `${n} rows removed`;
      },
    });
    const render = () => {
      const hadFocus = list.contains(doc.activeElement);
      const all = grid.getState().rows;
      const selected = grid.getState().selection.rowIds;
      const focused = grid.getFocusedCell()?.rowId;
      count.textContent = `Rows: ${all.length}`;
      selection.textContent = `Selected: ${selected.length}`;
      overlayText.textContent = overlay.getOverlayText();
      let focusEl: HTMLElement | undefined;
      list.replaceChildren(
        ...all.map((row) => {
          const el = doc.createElement('button');
          el.type = 'button';
          el.textContent = row.id;
          el.setAttribute('aria-pressed', String(selected.includes(row.id)));
          el.tabIndex = row.id === focused ? 0 : -1;
          if (row.id === focused) focusEl = el;
          el.addEventListener('click', () => {
            const cur = grid.getState().selection.rowIds;
            grid.setSelection(
              cur.includes(row.id)
                ? cur.filter((x) => x !== row.id)
                : [...cur, row.id],
            );
            grid.setFocusedCell({ rowId: row.id, columnId: 'title' });
            render();
            list.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
          });
          return el;
        }),
      );
      if (hadFocus) focusEl?.focus();
    };
    const run = (remove: { id: string }[]) => {
      announce.textContent = '';
      const res = tx.applyTransaction({ remove });
      result.textContent = `${res.remove.length} rows removed, ${res.missing.length} missing`;
      render();
    };
    const removeSelected = button('Remove selected', () =>
      run(grid.getState().selection.rowIds.map((id) => ({ id }))),
    );
    const removeIds = button('Remove ids', () =>
      run(
        input.value
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .map((id) => ({ id })),
      ),
    );
    const removeAll = button('Remove all rows', () =>
      run(grid.getState().rows.map(({ id }) => ({ id }))),
    );
    target.append(
      label,
      removeIds,
      removeSelected,
      removeAll,
      count,
      selection,
      result,
      announce,
      overlayText,
      list,
    );
    grid.setSelection([
      'ticket-10',
      'ticket-11',
      'ticket-12',
      'ticket-13',
      'ticket-14',
    ]);
    render();
  },
} satisfies Example;
