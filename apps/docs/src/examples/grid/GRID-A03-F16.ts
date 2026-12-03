import { createGrid } from '@warlockcode/warui-core';
import { createRowTransactions } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

interface Order {
  id: string;
  total: number;
}

const source = `const tx = createRowTransactions(api, { getRowId: (row) => row.id });
const { add, rejected } = tx.applyTransaction({ add: newOrders, addIndex: 0 });`;

const rowHeight = 24;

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
    const doc = target.ownerDocument;
    const field = (label: string, value: string, type: string) => {
      const l = doc.createElement('label');
      const i = doc.createElement('input');
      i.type = type;
      i.value = value;
      l.append(`${label} `, i);
      return { l, i };
    };
    const count = field('Count', '3', 'number');
    count.i.min = '1';
    count.i.max = '500';
    const at = field('addIndex', '', 'number');
    const button = (label: string, run: () => void) => {
      const b = doc.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.addEventListener('click', run);
      return b;
    };
    const total = doc.createElement('p');
    total.setAttribute('role', 'status');
    total.setAttribute('aria-label', 'Row count');
    const selection = doc.createElement('p');
    selection.setAttribute('role', 'status');
    selection.setAttribute('aria-label', 'Selection');
    const message = doc.createElement('p');
    message.setAttribute('role', 'status');
    message.setAttribute('aria-label', 'Transaction result');
    const added = doc.createElement('ul');
    added.setAttribute('aria-label', 'Added nodes');
    const viewport = doc.createElement('div');
    viewport.setAttribute('role', 'region');
    viewport.setAttribute('aria-label', 'Orders');
    viewport.tabIndex = 0;
    viewport.style.cssText = `height:240px;overflow:auto;position:relative`;
    const spacer = doc.createElement('div');
    spacer.style.position = 'relative';
    viewport.append(spacer);

    const rows: Order[] = Array.from({ length: 10000 }, (_, i) => ({
      id: `order-${i + 1}`,
      total: i,
    }));
    const grid = createGrid<Order>({
      batching: 'sync',
      development: false,
      rows,
      columns: [{ id: 'id', field: 'id' }],
      getRowId: (r) => r.id,
    });
    const tx = createRowTransactions(grid, {
      getRowId: (r) => r.id,
      onRowsAdded: (n) => {
        message.textContent = `${n} rows added`;
      },
    });
    const cache = new Map<string, HTMLButtonElement>();
    let next = 1;
    const render = () => {
      const all = grid.getState().rows;
      const selected = grid.getState().selection.rowIds;
      total.textContent = `Rows: ${all.length}`;
      selection.textContent = `Selected: ${selected.join(', ') || 'none'}`;
      spacer.style.height = `${all.length * rowHeight}px`;
      const first = Math.max(0, Math.floor(viewport.scrollTop / rowHeight) - 2);
      const last = Math.min(all.length, first + 20);
      const els: HTMLButtonElement[] = [];
      for (let i = first; i < last; i++) {
        const row = all[i] as Order;
        let el = cache.get(row.id);
        if (!el) {
          el = doc.createElement('button');
          el.type = 'button';
          el.textContent = row.id;
          el.style.cssText = `position:absolute;left:0;height:${rowHeight}px`;
          const id = row.id;
          el.addEventListener('click', () => {
            grid.setSelection([id]);
            render();
          });
          cache.set(row.id, el);
        }
        el.style.top = `${i * rowHeight}px`;
        el.setAttribute('aria-pressed', String(selected.includes(row.id)));
        els.push(el);
      }
      spacer.replaceChildren(...els);
    };
    viewport.addEventListener('scroll', render);
    const makeRows = (n: number): Order[] =>
      Array.from({ length: n }, () => ({
        id: `new-${next}`,
        total: next++,
      }));
    const show = (res: ReturnType<typeof tx.applyTransaction>) => {
      added.replaceChildren(
        ...res.add.map((n) => {
          const li = doc.createElement('li');
          li.textContent = `${n.id} at ${n.index}`;
          return li;
        }),
      );
      if (res.rejected.length)
        message.textContent = `Rejected: ${res.rejected.map((r) => r.id).join(', ')}`;
      render();
    };
    const apply = button('Apply add', () => {
      const n = Math.min(
        500,
        Math.max(1, Math.floor(Number(count.i.value)) || 1),
      );
      const idx = at.i.value.trim() === '' ? undefined : Number(at.i.value);
      message.textContent = '';
      show(tx.applyTransaction({ add: makeRows(n), addIndex: idx }));
    });
    const dup = button('Add duplicate id', () => {
      message.textContent = '';
      show(tx.applyTransaction({ add: [{ id: 'order-1', total: 0 }] }));
    });
    target.append(
      count.l,
      at.l,
      apply,
      dup,
      total,
      selection,
      message,
      added,
      viewport,
    );
    grid.setSelection(['order-5000']);
    viewport.scrollTop = 4990 * rowHeight;
    render();
  },
} satisfies Example;
