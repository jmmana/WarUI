import { createGrid } from '@warlockcode/warui-core';
import { createRowTransactions } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Order {
  id: string;
  total: number;
}

const source = `const tx = createRowTransactions(api, { getRowId: (row) => row.id });
const { add, rejected } = tx.applyTransaction({ add: newOrders, addIndex: 0 });`;

export default {
  featureId: 'GRID-A03-F16',
  title: 'Transaction: add rows',
  description:
    'applyTransaction add inserts rows into a 10,000-row grid without resetting scroll or selection.',
  expectedBehavior:
    'Rows are inserted at the given index or appended. Scroll position and selection are unchanged. Duplicate ids are rejected and reported.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'applyTransaction',
      description: 'Adds rows and returns the created nodes.',
    },
    {
      kind: 'Property',
      name: 'addIndex',
      description: 'Source index to insert at. Blank appends.',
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
    const rows: Order[] = Array.from({ length: 10000 }, (_, i) => ({
      id: `order-${i + 1}`,
      total: i,
    }));
    const grid = createGrid<Order>({
      batching: 'sync',
      development: false,
      rows,
      columns: [
        { id: 'id', field: 'id', header: 'Order', width: 220 },
        { id: 'total', field: 'total', header: 'Total', width: 140 },
      ],
      getRowId: (r) => r.id,
      defaultColDef: { sortable: true },
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Orders',
      selection: 'single',
      editable: [],
      rowId: (row) => row.id,
      height: 260,
    });
    const total = demo.output('Row count', '', 'Counts');
    const selection = demo.output('Selection', '', 'Selected');
    const message = demo.output('Transaction result', '', 'Result');
    const added = demo
      .box('Added nodes')
      .appendChild(demo.root.ownerDocument.createElement('ul'));
    added.setAttribute('aria-label', 'Added nodes');
    const tx = createRowTransactions(grid, {
      getRowId: (r) => r.id,
      onRowsAdded: (n) => {
        message.value = `${n} rows added`;
      },
    });
    let next = 1;
    const render = () => {
      const all = grid.getState().rows;
      const selected = grid.getState().selection.rowIds;
      total.value = `Rows: ${all.length}`;
      selection.value = `Selected: ${selected.join(', ') || 'none'}`;
    };
    grid.subscribe((s) => s.selection, render);
    const makeRows = (n: number): Order[] =>
      Array.from({ length: n }, () => ({
        id: `new-${next}`,
        total: next++,
      }));
    const show = (res: ReturnType<typeof tx.applyTransaction>) => {
      added.replaceChildren(
        ...res.add.map((n) => {
          const li = demo.root.ownerDocument.createElement('li');
          li.textContent = `${n.id} at ${n.index}`;
          return li;
        }),
      );
      if (res.rejected.length)
        message.value = `Rejected: ${res.rejected.map((r) => r.id).join(', ')}`;
      render();
    };
    demo.input(
      'Count',
      { type: 'number', min: '1', max: '500', value: '3' },
      () => undefined,
    );
    demo.input('addIndex', { type: 'number' }, () => undefined);
    const inputs = [
      ...demo.toolbar.querySelectorAll('input'),
    ] as HTMLInputElement[];
    const count = inputs[inputs.length - 2] as HTMLInputElement;
    const at = inputs[inputs.length - 1] as HTMLInputElement;
    demo.button('Apply add', () => {
      const n = Math.min(
        500,
        Math.max(1, Math.floor(Number(count.value)) || 1),
      );
      const idx = at.value.trim() === '' ? undefined : Number(at.value);
      message.value = '';
      show(tx.applyTransaction({ add: makeRows(n), addIndex: idx }));
    });
    demo.button('Add duplicate id', () => {
      message.value = '';
      show(tx.applyTransaction({ add: [{ id: 'order-1', total: 0 }] }));
    });
    grid.setSelection(['order-5000']);
    demo.view.scrollToRow(4990);
    render();
  },
} satisfies Example;
