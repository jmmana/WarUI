import { createGrid, type GridApi } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

interface Invoice {
  invoice: string;
  customer: string;
  amount: number;
}

const source = `const api = createGrid({
  rows: [],
  columns,
  rowModel: 'remote',
  blockSize: 10,
  maxCachedBlocks: 3,
  getRowId: (row) => row.invoice,
  remoteSource: { fetchWindow },
});
api.setSelection(['INV-1001']);
api.getRowNodeById('INV-1001'); // undefined while its block is evicted`;

const TOTAL = 200;
const PAGE = 10;

const makeServer = (reversed: boolean): Invoice[] => {
  const rows = Array.from({ length: TOTAL }, (_, i) => ({
    invoice: `INV-${1001 + i}`,
    customer: `Customer ${(i % 7) + 1}`,
    amount: 100 + i,
  }));
  return reversed ? rows.reverse() : rows;
};

export default {
  featureId: 'GRID-A04-F07',
  title: 'Stable row identity across reloads',
  description:
    'Key remote rows by invoice number so selection and focus survive eviction, refetches and server reordering.',
  expectedBehavior:
    'With getRowId, selections and focus follow the rows after eviction or reorder. In index fallback mode, a banner explains that the selection now points at different rows after the server reorders.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'getRowId',
      description: 'Maps a row to its stable id.',
    },
    {
      kind: 'Method',
      name: 'getRowNodeById',
      description: 'Returns a loaded row node by id, otherwise undefined.',
    },
    {
      kind: 'Method',
      name: 'resolveRemoteFocus',
      description: 'Restores focus by id, then by index.',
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
    let mode: 'id' | 'index' = 'id';
    let reversed = false;
    let top = 0;
    let server = makeServer(false);

    const select = doc.createElement('select');
    select.add(new Option('getRowId', 'id'));
    select.add(new Option('Index fallback', 'index'));
    const selectLabel = doc.createElement('label');
    selectLabel.append('Identity mode ', select);
    const banner = doc.createElement('p');
    banner.setAttribute('role', 'status');
    banner.setAttribute('aria-label', 'Identity banner');
    const selection = doc.createElement('p');
    selection.setAttribute('role', 'status');
    selection.setAttribute('aria-label', 'Selection');
    const scroller = doc.createElement('div');
    scroller.setAttribute('role', 'grid');
    scroller.setAttribute('aria-label', 'Invoices');
    scroller.setAttribute('aria-rowcount', String(TOTAL));

    function build(): GridApi<Invoice> {
      const api = createGrid<Invoice>({
        batching: 'sync',
        rows: [],
        columns: [
          { id: 'invoice', field: 'invoice' },
          { id: 'customer', field: 'customer' },
          { id: 'amount', field: 'amount' },
        ],
        rowModel: 'remote',
        blockSize: PAGE,
        maxCachedBlocks: 3,
        ...(mode === 'id' && { getRowId: (row: Invoice) => row.invoice }),
        remoteSource: {
          fetchWindow: (r) => ({
            rows: server.slice(r.startIndex, r.endIndex),
            totalCount: TOTAL,
          }),
        },
      });
      api.on('remoteWindowLoaded', () => render());
      api.on('blockEvicted', () => render());
      return api;
    }

    const idOf = (index: number, row: Invoice) =>
      mode === 'id' ? row.invoice : String(index);

    function render(): void {
      const hadFocus = scroller.contains(doc.activeElement);
      const selected = new Set(grid.getState().selection.rowIds);
      const rows: HTMLElement[] = [];
      for (let i = top; i < Math.min(top + PAGE, TOTAL); i++) {
        const row = doc.createElement('div');
        row.setAttribute('role', 'row');
        row.setAttribute('aria-rowindex', String(i + 1));
        const cell = doc.createElement('span');
        cell.setAttribute('role', 'gridcell');
        const data = grid.getRemoteRow(i);
        if (!data) {
          row.setAttribute('aria-busy', 'true');
          cell.textContent = 'Loading…';
        } else {
          const id = idOf(i, data);
          const on = selected.has(id);
          row.setAttribute('aria-selected', String(on));
          const button = doc.createElement('button');
          button.type = 'button';
          button.dataset.index = String(i);
          button.setAttribute('aria-label', `Select ${data.invoice}`);
          button.setAttribute('aria-pressed', String(on));
          button.textContent = `${data.invoice} ${data.customer}`;
          button.addEventListener('focus', () =>
            grid.setRemoteFocus(i, 'invoice'),
          );
          button.addEventListener('click', () => {
            const ids = grid.getState().selection.rowIds;
            grid.setSelection(
              ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id],
            );
            render();
          });
          cell.append(button);
        }
        row.append(cell);
        rows.push(row);
      }
      scroller.replaceChildren(...rows);
      if (hadFocus) {
        const focus = grid.resolveRemoteFocus();
        if (focus)
          scroller
            .querySelector<HTMLElement>(`[data-index="${focus.index}"]`)
            ?.focus();
      }
      const names = [...grid.getState().selection.rowIds].map((id) => {
        const node = grid.getRowNodeById(id);
        return node ? node.data.invoice : `${id} (not loaded)`;
      });
      selection.textContent = `Selected: ${names.length ? names.join(', ') : 'none'}`;
      banner.textContent =
        mode === 'id'
          ? 'getRowId maps to the invoice number, so the selection follows the rows.'
          : reversed
            ? 'Index fallback: the server reordered the data, so the selection now points at different rows.'
            : 'Index fallback: ids are row positions, so a reorder moves the selection to other rows.';
    }

    let grid = build();
    const load = () => grid.requestWindow(top, Math.min(top + PAGE, TOTAL));
    const jump = (to: number) => {
      top = to;
      render();
      load();
    };
    select.addEventListener('change', () => {
      mode = select.value === 'index' ? 'index' : 'id';
      reversed = false;
      server = makeServer(false);
      grid.dispose();
      grid = build();
      render();
      load();
    });
    target.append(
      selectLabel,
      action(doc, 'Server reorders data', () => {
        reversed = !reversed;
        server = makeServer(reversed);
        grid.resetRemote();
        render();
        load();
      }),
      action(doc, 'Evict all blocks', () => {
        grid.resetRemote();
        render();
        load();
      }),
      action(doc, 'Jump to row 100', () => jump(100)),
      action(doc, 'Back to top', () => jump(0)),
      banner,
      selection,
      scroller,
    );
    render();
    load();
  },
} satisfies Example;
