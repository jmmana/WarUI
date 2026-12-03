import { createGrid, type ColumnDef } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const rows = Array.from({ length: 50 }, (_, index) => ({
  id: index + 1,
  customer: `Customer ${index + 1}`,
  date: `2026-11-${String((index % 30) + 1).padStart(2, '0')}`,
  amount: (index + 1) * 10,
  status: index % 2 ? 'Paid' : 'Open',
  notes: index === 0 ? '東京, delivery' : '',
}));

const columns: ColumnDef<(typeof rows)[number]>[] = [
  { id: 'id', field: 'id', header: 'Order' },
  { id: 'customer', field: 'customer', header: 'Customer' },
  { id: 'date', field: 'date', header: 'Date' },
  { id: 'amount', field: 'amount', header: 'Amount' },
  { id: 'status', field: 'status', header: 'Status' },
  { id: 'notes', field: 'notes', header: 'Notes' },
];

const source = `import { createGrid } from '@warlockcode/warui-core';

const grid = createGrid({ rows, columns });
grid.exportData({ format: 'csv', fileName: 'orders', includeHeader: true });`;

export default {
  featureId: 'GRID-A20-F01',
  title: 'Basic CSV export',
  description: 'Download the current orders table as CSV.',
  expectedBehavior:
    'The download contains 50 orders in table order and includes a header when enabled.',
  controls: [
    { name: 'fileName', label: 'File name', type: 'text', default: 'orders' },
    {
      name: 'includeHeader',
      label: 'Include header row',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'customerFirst',
      label: 'Show Customer first',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'descending',
      label: 'Sort newest first',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    {
      kind: 'Method',
      name: 'exportData',
      type: '(options: GridExportOptions) => CsvExport',
      description:
        'Downloads CSV in the browser and returns its file name and text.',
    },
    {
      kind: 'Property',
      name: 'column.exportable',
      description: 'Set to false to omit a column.',
    },
    {
      kind: 'Property',
      name: 'column.exportHeader',
      description: 'Override the CSV header text.',
    },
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
    const currentColumns = [...columns];
    if (values.customerFirst)
      currentColumns.splice(0, 2, ...columns.slice(0, 2).reverse());
    const grid = createGrid({
      rows,
      columns: currentColumns,
      batching: 'sync',
    });
    if (values.descending)
      grid.setSort([{ columnId: 'id', direction: 'desc' }]);
    const table = doc.createElement('table');
    table.setAttribute('aria-label', 'Orders');
    const head = table.createTHead().insertRow();
    for (const column of grid.getColumns()) {
      const header = doc.createElement('th');
      header.scope = 'col';
      header.textContent = column.header ?? column.id;
      head.append(header);
    }
    const body = table.createTBody();
    for (const order of grid.getVisibleRows()) {
      const row = body.insertRow();
      for (const column of grid.getColumns()) {
        row.insertCell().textContent = String(
          grid.getCellValue(order, column.id) ?? '',
        );
      }
    }
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    target.append(
      action(doc, 'Export CSV', () => {
        const file = grid.exportData({
          format: 'csv',
          fileName: String(values.fileName),
          includeHeader: values.includeHeader === true,
        });
        status.textContent = `Downloaded ${file.fileName}`;
      }),
      status,
      table,
    );
  },
} satisfies Example;
