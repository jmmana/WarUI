import {
  createGrid,
  createOverlay,
  createRowTransactions,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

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
    const rows: Ticket[] = Array.from({ length: 200 }, (_, i) => ({
      id: `ticket-${i + 1}`,
      title: `Ticket ${i + 1}`,
    }));
    const grid = createGrid<Ticket>({
      batching: 'sync',
      development: false,
      rows,
      columns: [
        { id: 'id', field: 'id', header: 'Id', width: 160 },
        { id: 'title', field: 'title', header: 'Title', width: 260 },
      ],
      getRowId: (r) => r.id,
      defaultColDef: { sortable: true },
      focusRestoreOnRefresh: true,
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Tickets',
      height: 260,
      emptyText: 'No rows to show',
    });
    const count = demo.output('Row count', '', 'Rows');
    const selection = demo.output('Selection', '', 'Selection');
    const result = demo.output('Transaction result', '', 'Transaction');
    const announce = demo.output('Announcement', '', 'Announcement');
    announce.setAttribute('aria-live', 'polite');
    const overlayText = demo.output('Overlay', '', 'Overlay');
    const overlay = createOverlay(grid);
    const tx = createRowTransactions(grid, {
      getRowId: (r) => r.id,
      onRowsRemoved: (n) => {
        announce.value = `${n} rows removed`;
      },
    });
    const sync = () => {
      count.value = `Rows: ${grid.getState().rows.length}`;
      selection.value = `Selected: ${grid.getState().selection.rowIds.length}`;
      overlayText.value = overlay.getOverlayText();
    };
    grid.subscribe((s) => s.version, sync);
    const run = (remove: { id: string }[]) => {
      announce.value = '';
      const res = tx.applyTransaction({ remove });
      result.value = `${res.remove.length} rows removed, ${res.missing.length} missing`;
      sync();
    };
    const input = demo.input(
      'Ids to remove',
      { type: 'text' },
      () => undefined,
    );
    input.value = 'ticket-100';
    demo.button('Remove ids', () =>
      run(
        input.value
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .map((id) => ({ id })),
      ),
    );
    demo.button('Remove selected', () =>
      run(grid.getState().selection.rowIds.map((id) => ({ id }))),
    );
    demo.button('Remove all rows', () =>
      run(grid.getState().rows.map(({ id }) => ({ id }))),
    );
    grid.setSelection([
      'ticket-10',
      'ticket-11',
      'ticket-12',
      'ticket-13',
      'ticket-14',
    ]);
    sync();
  },
} satisfies Example;
