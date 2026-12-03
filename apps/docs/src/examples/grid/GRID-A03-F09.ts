import { createGrid, createImmutableData } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

interface Item {
  id: number;
  name: string;
  qty: number;
}

const source = `const data = createImmutableData(grid, {
  getRowId: (row) => row.id,
  onRowDataUpdated: ({ updated, unchanged }) => render(updated),
});
store = store.map((r) => (r.id === 5 ? { ...r, qty: r.qty + 1 } : r));
data.setRowData(store);`;

const initial = (): Item[] =>
  Array.from({ length: 200 }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    qty: 0,
  }));

export default {
  featureId: 'GRID-A03-F09',
  title: 'Immutable data replacement',
  description:
    'Replace the row array on every change. The grid detects changed rows by reference and refreshes only those.',
  expectedBehavior:
    'Updating one row re-renders only that row. Replacing the array with identical copies re-renders nothing. Without getRowId the whole set re-binds and scroll resets.',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createImmutableData',
      description: 'Reconciles replacement arrays by reference.',
    },
    {
      kind: 'Option',
      name: 'getRowId',
      description: 'Enables id-based reconciliation and scroll preservation.',
    },
    {
      kind: 'Callback',
      name: 'onRowDataUpdated',
      description: 'Reports added, updated, removed and unchanged rows.',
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
    let store = initial();
    let useId = true;
    let showCounts = true;
    let grid = createGrid<Item>({
      batching: 'sync',
      rows: store,
      columns: [{ id: 'id', field: 'id' }],
      getRowId: (r) => r.id,
    });
    let data = createImmutableData(grid, {});
    let entries = new Map<
      string,
      { ref: Item; el: HTMLElement; count: number }
    >();
    let rendered = 0;
    let announce = '';

    const button = (label: string, run: () => void) => {
      const b = doc.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.addEventListener('click', run);
      return b;
    };
    const check = (
      label: string,
      checked: boolean,
      run: (v: boolean) => void,
    ) => {
      const input = doc.createElement('input');
      input.type = 'checkbox';
      input.checked = checked;
      input.addEventListener('change', () => run(input.checked));
      const wrap = doc.createElement('label');
      wrap.append(input, ` ${label}`);
      return wrap;
    };
    const report = doc.createElement('output');
    report.setAttribute('role', 'status');
    report.setAttribute('aria-label', 'Render report');
    const live = doc.createElement('p');
    live.setAttribute('role', 'status');
    live.setAttribute('aria-live', 'polite');
    live.setAttribute('aria-label', 'Focus announcement');
    const body = doc.createElement('div');
    body.setAttribute('role', 'grid');
    body.setAttribute('aria-label', 'Items');
    body.style.cssText = 'height:200px;overflow:auto';

    const render = () => {
      const next = new Map<
        string,
        { ref: Item; el: HTMLElement; count: number }
      >();
      rendered = 0;
      const els = grid.getVisibleRows().map((row, i) => {
        const key = useId ? String(row.id) : String(i);
        const old = entries.get(key);
        if (useId && old && old.ref === row) {
          next.set(key, old);
          return old.el;
        }
        rendered++;
        const count = (old?.count ?? 0) + 1;
        const el = doc.createElement('div');
        el.setAttribute('role', 'row');
        el.tabIndex = -1;
        el.textContent = `${row.name} qty ${row.qty}${showCounts ? ` renders: ${count}` : ''}`;
        next.set(key, { ref: row, el, count });
        return el;
      });
      entries = next;
      body.replaceChildren(...els);
      if (!useId) body.scrollTop = 0;
      report.value = `Rows re-rendered: ${rendered}`;
      live.textContent = announce;
    };
    const build = () => {
      grid.dispose();
      store = initial();
      entries = new Map();
      grid = createGrid<Item>({
        batching: 'sync',
        rows: store,
        columns: [{ id: 'id', field: 'id' }],
        ...(useId && { getRowId: (r: Item) => r.id }),
      });
      data = createImmutableData(grid, {
        ...(useId && { getRowId: (r: Item) => r.id }),
        onRowDataUpdated: (e) => {
          announce = e.focusMoved
            ? `Focus moved to row ${e.focusMoved.to}`
            : '';
        },
      });
      render();
    };
    const apply = (next: Item[]) => {
      store = next;
      data.setRowData(next);
      render();
    };

    target.append(
      button('Update 1 row immutably', () =>
        apply(store.map((r, i) => (i === 49 ? { ...r, qty: r.qty + 1 } : r))),
      ),
      button('Replace the whole array with identical copies', () =>
        apply([...store]),
      ),
      check('Use getRowId', true, (v) => {
        useId = v;
        build();
      }),
      check('Show render counter', true, (v) => {
        showCounts = v;
        entries = new Map();
        render();
      }),
      report,
      live,
      body,
    );
    build();
  },
} satisfies Example;
