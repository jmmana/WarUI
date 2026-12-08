import { createGrid, type ColumnDef } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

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
  controls: [],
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
  render(target) {
    let customerFirst = false;
    let descending = false;
    const build = () => {
      const currentColumns = [...columns];
      if (customerFirst)
        currentColumns.splice(0, 2, ...columns.slice(0, 2).reverse());
      const grid = createGrid({
        rows,
        columns: currentColumns,
        batching: 'sync',
        defaultColDef: { sortable: true },
        getRowId: (row) => String(row.id),
      });
      if (descending) grid.setSort([{ columnId: 'id', direction: 'desc' }]);
      return grid;
    };
    const demo = mountGridDemo(target, {
      grid: build(),
      label: 'Orders',
      editable: [],
    });
    const fileName = demo.input('File name', {}, () => undefined);
    fileName.value = 'orders';
    let includeHeader = true;
    demo.toggle('Include header row', true, (on) => {
      includeHeader = on;
    });
    demo.toggle('Show Customer first', false, (on) => {
      customerFirst = on;
      demo.setGrid(build());
    });
    demo.toggle('Sort newest first', false, (on) => {
      descending = on;
      demo.setGrid(build());
    });
    const status = demo.output('Export status', '', 'Export');
    status.setAttribute('role', 'status');
    demo.button(
      'Export CSV',
      () => {
        const file = demo.grid.exportData({
          format: 'csv',
          fileName: fileName.value,
          includeHeader,
        });
        status.value = `Downloaded ${file.fileName}`;
      },
      { primary: true },
    );
  },
} satisfies Example;
