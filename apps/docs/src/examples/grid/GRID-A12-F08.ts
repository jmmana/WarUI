import {
  createClipboardCopy,
  createGrid,
  createRangeSelection,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { cellOf, markRange } from './_demo/cells.js';

const source = `const copy = createClipboardCopy(grid, {
  selection,
  clipboard: { includeHeaders: true },
});
await copy.copySelection();`;

type Order = { id: number; date: string; amount: number; paid: boolean };
const orders: Order[] = [
  { id: 1001, date: '2024-03-01', amount: 1200.5, paid: true },
  { id: 1002, date: '2024-03-02', amount: 85, paid: false },
  { id: 1003, date: '2024-03-05', amount: 9.99, paid: true },
  { id: 1004, date: '2024-03-09', amount: 410, paid: true },
];

export default {
  featureId: 'GRID-A12-F08',
  title: 'Copy range to clipboard',
  description: 'Copy a selected block of orders as TSV and as an HTML table.',
  expectedBehavior:
    'Copy writes the range and the previews show tab and newline separated text.',
  controls: [],
  api: [
    { kind: 'Method', name: 'createClipboardCopy' },
    { kind: 'Method', name: 'copySelection' },
    { kind: 'Property', name: 'includeHeaders', type: 'boolean' },
    { kind: 'Property', name: 'serializeCell', type: 'function' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },

  render(target) {
    const doc = target.ownerDocument;
    const grid = createGrid<Order>({
      rows: orders,
      getRowId: (r) => r.id,
      batching: 'sync',
      columns: [
        { id: 'id', header: 'Order', field: 'id' },
        { id: 'date', header: 'Date', field: 'date' },
        { id: 'amount', header: 'Amount', field: 'amount' },
        { id: 'paid', header: 'Paid', field: 'paid' },
      ],
    });
    const selection = createRangeSelection(grid, {
      rangeSelection: { enabled: true },
    });
    const fmt = (row: Order, id: string): string => {
      if (id === 'date')
        return new Date(row.date).toLocaleDateString('en-US', {
          timeZone: 'UTC',
        });
      if (id === 'amount')
        return new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
        }).format(row.amount);
      if (id === 'paid') return row.paid ? 'Yes' : 'No';
      return String(row.id);
    };
    const demo = mountGridDemo<Order>(target, {
      grid,
      label: 'Orders',
      height: 240,
      selection: 'none',
      editable: [],
      hideStatus: true,
      renderCell: (host, row, columnId) => {
        const { el, rowIndex, columnIndex } = cellOf(host);
        markRange(el, selection.isCellSelected(rowIndex, columnIndex));
        host.textContent = fmt(row, columnId);
      },
    });
    let includeHeaders = true;
    let valueMode: 'raw' | 'formatted' = 'raw';
    demo.toggle('Include headers', true, (on) => {
      includeHeaders = on;
    });
    demo.select(
      'Value mode',
      [
        ['raw', 'raw'],
        ['formatted', 'formatted'],
      ],
      (value) => {
        valueMode = value === 'formatted' ? 'formatted' : 'raw';
      },
    );
    demo.button('Select orders block', () => {
      selection.pointerDown({ rowIndex: 0, columnIndex: 0 });
      selection.pointerMove({ rowIndex: 2, columnIndex: 3 });
      selection.pointerUp();
      demo.refresh();
      status.value = 'Range selected';
    });
    demo.button('Copy range', () => {
      const copy = createClipboardCopy(grid, {
        selection,
        clipboard: { includeHeaders },
        valueMode,
        formatCell: fmt,
        writeClipboard: async (data) => {
          try {
            await doc.defaultView?.navigator.clipboard.writeText(
              data['text/plain'],
            );
          } catch {
            // Preview still shows the payload when the clipboard is blocked.
          }
        },
      });
      void copy.copySelection().then((r) => {
        status.value = r.message;
        plain.value = r.plain;
        html.value = r.html;
      });
    });
    const status = demo.output('Copy result', '', 'Clipboard');
    const preview = (label: string) => {
      const area = doc.createElement('textarea');
      area.readOnly = true;
      area.rows = 6;
      area.setAttribute('aria-label', label);
      demo.box('Payload').append(area);
      return area;
    };
    const plain = preview('Plain text preview');
    const html = preview('HTML preview');
  },
} satisfies Example;
