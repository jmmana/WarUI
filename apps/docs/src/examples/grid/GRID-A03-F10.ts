import { createCellRefresher } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

interface Item {
  id: string;
  name: string;
  price: number;
}

const source = `const refresher = createCellRefresher({
  getValue: (rowId, columnId) => rows.get(rowId)[columnId],
  renderCell: ({ rowId, columnId, value }) => paint(rowId, columnId, value),
  redrawRow: (rowId) => rebuildRow(rowId),
});
row.price = 42; // mutated in place, the grid cannot see it
refresher.refreshCells({ rowIds: [row.id], columns: ['price'], force: false });
refresher.redrawRows({ rowIds: [row.id] }); // keeps focus on the same cell`;

export default {
  featureId: 'GRID-A03-F10',
  title: 'In-place mutation and manual refresh',
  description:
    'When code mutates row objects in place, refreshCells and redrawRows tell the grid what changed, with optional scoping and a force flag.',
  expectedBehavior:
    'With refresh off the displayed prices go stale. With refresh on, changed cells update. With force off only cells whose value differs are repainted. redrawRows recreates the row elements and keeps focus.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'refreshCells(params)',
      description: 'Repaints rendered cells whose value changed.',
    },
    {
      kind: 'Method',
      name: 'redrawRows(params)',
      description: 'Rebuilds row elements and keeps focus.',
    },
    {
      kind: 'Option',
      name: 'force',
      description: 'Repaints even when the value compares equal.',
    },
    {
      kind: 'Callback',
      name: 'onCellRefreshed',
      description: 'Fires for each repainted cell.',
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
    const toggle = (label: string, checked: boolean) => {
      const input = doc.createElement('input');
      input.type = 'checkbox';
      input.checked = checked;
      const el = doc.createElement('label');
      el.append(input, ` ${label}`);
      return { input, el };
    };
    const auto = toggle('Call refreshCells after each mutation', false);
    const force = toggle('Force', false);
    const scope = doc.createElement('select');
    for (const name of ['all', 'price column', 'row 1'])
      scope.add(new Option(name, name));
    const scopeLabel = doc.createElement('label');
    scopeLabel.append('Scope ', scope);
    const mutate = doc.createElement('button');
    mutate.type = 'button';
    mutate.textContent = 'Mutate prices now';
    const redraw = doc.createElement('button');
    redraw.type = 'button';
    redraw.textContent = 'redrawRows';
    redraw.title = 'Or press r on a focused cell, which keeps focus';
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Refresh status');
    const table = doc.createElement('table');
    table.setAttribute('aria-label', 'Items');

    const rows = new Map<string, Item>();
    for (let i = 1; i <= 50; i++)
      rows.set(`r${i}`, { id: `r${i}`, name: `Item ${i}`, price: i });
    const cells = new Map<string, HTMLTableCellElement>();
    const trs = new Map<string, HTMLTableRowElement>();
    let refreshedCount = 0;
    const columns = ['name', 'price'] as const;
    const build = (item: Item) => {
      const tr = doc.createElement('tr');
      for (const columnId of columns) {
        const td = doc.createElement('td');
        td.tabIndex = -1;
        td.dataset.row = item.id;
        td.dataset.col = columnId;
        td.textContent = String(item[columnId]);
        cells.set(`${item.id}.${columnId}`, td);
        tr.append(td);
        refresher.cellRendered(item.id, columnId, item[columnId]);
      }
      trs.set(item.id, tr);
      return tr;
    };
    const refresher = createCellRefresher({
      getValue: (rowId, columnId) =>
        rows.get(rowId)![columnId as 'name' | 'price'],
      renderCell: ({ rowId, columnId, value }) => {
        const td = cells.get(`${rowId}.${columnId}`);
        if (td) td.textContent = String(value);
      },
      redrawRow: (rowId) => {
        const old = trs.get(rowId);
        const next = build(rows.get(rowId)!);
        old?.replaceWith(next);
      },
      getFocusedCell: () => {
        const active = doc.activeElement as HTMLElement | null;
        return active?.dataset.row
          ? { rowId: active.dataset.row, columnId: active.dataset.col ?? '' }
          : undefined;
      },
      setFocusedCell: ({ rowId, columnId }) =>
        cells.get(`${rowId}.${columnId}`)?.focus(),
      onCellRefreshed: () => {
        refreshedCount += 1;
      },
    });
    table.append(...[...rows.values()].map(build));

    const mutatePrices = () => {
      for (let i = 0; i < 5; i++) {
        const item = rows.get(`r${1 + Math.floor(Math.random() * 50)}`)!;
        item.price += 1;
      }
      rows.get('r1')!.price += 1;
      if (auto.input.checked) doRefresh();
    };
    const doRefresh = () => {
      const params =
        scope.value === 'price column'
          ? { columns: ['price'] }
          : scope.value === 'row 1'
            ? { rowIds: ['r1'] }
            : {};
      const done = refresher.refreshCells({
        ...params,
        force: force.input.checked,
      });
      status.textContent = `Refreshed ${done.length} cells (${refreshedCount} total)`;
    };
    mutate.addEventListener('click', mutatePrices);
    redraw.addEventListener('click', () => {
      refresher.redrawRows();
      status.textContent = 'Rows redrawn';
    });
    table.addEventListener('keydown', (event) => {
      if (event.key !== 'r') return;
      refresher.redrawRows();
      status.textContent = 'Rows redrawn';
    });
    const timer = setInterval(mutatePrices, 1000);
    new MutationObserver(() => {
      if (!doc.contains(target)) clearInterval(timer);
    }).observe(doc, { childList: true, subtree: true });
    target.append(auto.el, force.el, scopeLabel, mutate, redraw, status, table);
  },
} satisfies Example;
