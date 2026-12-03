import {
  createClipboardCopy,
  createGrid,
  createRangeSelection,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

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
  controls: [
    {
      name: 'headers',
      label: 'Include headers',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'mode',
      label: 'Value mode',
      type: 'select',
      default: 'raw',
      options: [
        { value: 'raw', label: 'raw' },
        { value: 'formatted', label: 'formatted' },
      ],
    },
  ],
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
  render(target, values) {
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
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    const plain = doc.createElement('textarea');
    plain.readOnly = true;
    plain.rows = 6;
    plain.setAttribute('aria-label', 'Plain text preview');
    const html = doc.createElement('textarea');
    html.readOnly = true;
    html.rows = 6;
    html.setAttribute('aria-label', 'HTML preview');
    const copy = createClipboardCopy(grid, {
      selection,
      clipboard: { includeHeaders: values.headers === true },
      valueMode: values.mode === 'formatted' ? 'formatted' : 'raw',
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
    const table = doc.createElement('table');
    table.createCaption().textContent = 'Orders';
    const head = table.createTHead().insertRow();
    for (const c of grid.getColumns()) {
      const th = doc.createElement('th');
      th.scope = 'col';
      th.textContent = c.header ?? c.id;
      head.append(th);
    }
    const body = table.createTBody();
    for (const row of orders) {
      const tr = body.insertRow();
      for (const c of grid.getColumns())
        tr.insertCell().textContent = fmt(row, c.id);
    }
    const selectBlock = action(doc, 'Select orders block', () => {
      selection.pointerDown({ rowIndex: 0, columnIndex: 0 });
      selection.pointerMove({ rowIndex: 2, columnIndex: 3 });
      selection.pointerUp();
      table.style.outline = '2px solid royalblue';
      status.textContent = 'Range selected';
    });
    const run = action(doc, 'Copy range', () => {
      void copy.copySelection().then((r) => {
        status.textContent = r.message;
        plain.value = r.plain;
        html.value = r.html;
        if (r.ok) {
          table.style.outline = '2px solid seagreen';
          doc.defaultView?.setTimeout(() => {
            table.style.outline = '';
          }, 400);
        }
      });
    });
    target.append(selectBlock, run, status, table, plain, html);
  },
} satisfies Example;
