import { createGrid, type GridApi } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountRemoteDemo } from './_demo/remote-demo.js';

interface Invoice {
  invoice: string;
  customer: string;
  amount: number;
}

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
    let server = makeServer(false);
    let onChange: () => void = () => undefined;
    function build(): GridApi<Invoice> {
      const api = createGrid<Invoice>({
        batching: 'sync',
        rows: [],
        columns: [
          { id: 'invoice', field: 'invoice', header: 'Invoice', width: 180 },
          { id: 'customer', field: 'customer', header: 'Customer', width: 200 },
          { id: 'amount', field: 'amount', header: 'Amount' },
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
      api.on('remoteWindowLoaded', () => onChange());
      api.on('blockEvicted', () => onChange());
      return api;
    }
    let grid = build();

    const loaded = (row: Invoice) => row.invoice.startsWith('INV-');
    const idOf = (row: Invoice, index: number) =>
      mode === 'id' ? row.invoice : String(index);
    const selected = (id: string) =>
      grid.getState().selection.rowIds.includes(id);
    // One persistent button per invoice, so a redraw does not drop it.
    const buttons = new Map<string, HTMLButtonElement>();
    const remote = mountRemoteDemo(target, grid, {
      label: 'Invoices',
      hideStatus: true,
      height: 300,
      selection: 'multiple',
      rowId: (row, index) =>
        loaded(row) ? idOf(row, index) : `pending-${index}`,
      isRowSelected: (id) => selected(id),
      onRowActivate: (id, row) => {
        if (!loaded(row)) return;
        const ids = grid.getState().selection.rowIds;
        grid.setSelection(
          ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id],
        );
        onChange();
      },
      onActiveCellChange: (cell) => {
        if (cell && cell.rowIndex >= 0)
          grid.setRemoteFocus(cell.rowIndex, 'invoice');
      },
      request: (instance, top) =>
        instance.requestWindow(top, Math.min(top + PAGE, TOTAL)),
      renderCell: (host: HTMLElement, row: Invoice, columnId: string) => {
        if (columnId !== 'invoice' || !loaded(row)) return false;
        let button = buttons.get(row.invoice);
        if (!button) {
          button = doc.createElement('button');
          button.type = 'button';
          button.className = 'wgd-btn';
          button.tabIndex = -1;
          button.setAttribute('aria-label', `Select ${row.invoice}`);
          button.textContent = row.invoice;
          buttons.set(row.invoice, button);
        }
        const index = server.findIndex((r) => r.invoice === row.invoice);
        button.setAttribute('aria-pressed', String(selected(idOf(row, index))));
        host.append(button);
        return true;
      },
    });
    const { demo } = remote;
    const banner = demo.output('Identity banner', '', 'Identity');
    const selection = demo.output('Selection', '', 'Selected rows');
    onChange = () => {
      remote.refresh();
      const names = [...grid.getState().selection.rowIds].map((id) => {
        const node = grid.getRowNodeById(id);
        return node ? node.data.invoice : `${id} (not loaded)`;
      });
      selection.value = `Selected: ${names.length ? names.join(', ') : 'none'}`;
      banner.value =
        mode === 'id'
          ? 'getRowId maps to the invoice number, so the selection follows the rows.'
          : reversed
            ? 'Index fallback: the server reordered the data, so the selection now points at different rows.'
            : 'Index fallback: ids are row positions, so a reorder moves the selection to other rows.';
    };
    const jump = (to: number) => {
      demo.view.scrollToRow(to);
      grid.requestWindow(to, Math.min(to + PAGE, TOTAL));
      onChange();
    };
    const reload = () => {
      grid.resetRemote();
      remote.load();
      grid.resolveRemoteFocus();
      onChange();
    };
    demo.select(
      'Identity mode',
      [
        ['id', 'getRowId'],
        ['index', 'Index fallback'],
      ],
      (value) => {
        mode = value === 'index' ? 'index' : 'id';
        reversed = false;
        server = makeServer(false);
        const previous = grid;
        grid = build();
        remote.useGrid(grid);
        previous.dispose();
        onChange();
      },
    );
    demo.button('Server reorders data', () => {
      reversed = !reversed;
      server = makeServer(reversed);
      reload();
    });
    demo.button('Evict all blocks', reload);
    demo.button('Jump to row 100', () => jump(100));
    demo.button('Back to top', () => jump(0));
    remote.load();
    onChange();
  },
} satisfies Example;
