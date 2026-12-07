import { createGrid, type GridExportValueMode } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const rows = [
  {
    amount: 1234.5,
    rate: 0.15,
    date: new Date('2026-01-01T00:00:00Z'),
    status: 'P',
  },
];
const source = `grid.exportData({ format: 'csv', valueMode: 'formatted' });`;

export default {
  featureId: 'GRID-A20-F05',
  title: 'Raw and formatted export values',
  description: 'Export the source values or the labels shown to users.',
  expectedBehavior:
    'Formatted amounts include a currency symbol. The status override retains the source code.',
  controls: [],
  api: [
    { kind: 'Property', name: 'valueMode', type: "'raw' | 'formatted'" },
    {
      kind: 'Property',
      name: 'exportValueGetter',
      type: '(context: GridExportValueContext) => unknown',
    },
    {
      kind: 'Property',
      name: 'exportFormatter',
      type: '(value: unknown) => string',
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
    let valueMode: GridExportValueMode = 'raw';
    let override = false;
    const grid = createGrid({
      rows,
      batching: 'sync',
      getRowId: () => '1',
      columns: [
        {
          id: 'amount',
          field: 'amount',
          header: 'Amount',
          exportFormatter: (value) =>
            new Intl.NumberFormat('en-US', {
              style: 'currency',
              currency: 'USD',
            }).format(Number(value)),
        },
        {
          id: 'rate',
          field: 'rate',
          header: 'Rate',
          exportFormatter: (value) =>
            new Intl.NumberFormat('en-US', { style: 'percent' }).format(
              Number(value),
            ),
        },
        {
          id: 'date',
          field: 'date',
          header: 'Date',
          exportFormatter: (value) =>
            (value as Date).toLocaleDateString('en-US', { timeZone: 'UTC' }),
        },
        {
          id: 'status',
          field: 'status',
          header: 'Status',
          exportValueGetter: ({ value }) =>
            valueMode === 'formatted' && !override ? 'Paid' : value,
        },
      ],
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Invoices',
      editable: [],
      selection: 'single',
      height: 160,
    });
    const preview = demo.code('Export preview');
    preview.setAttribute('aria-live', 'polite');
    demo.select(
      'Value mode',
      [
        ['raw', 'raw'],
        ['formatted', 'formatted'],
      ],
      (value) => {
        valueMode = value as GridExportValueMode;
      },
      'raw',
    );
    demo.toggle('Export status code', false, (on) => {
      override = on;
    });
    demo.button(
      'Export CSV',
      () => {
        preview.textContent = grid.exportData({
          format: 'csv',
          valueMode,
        }).text;
      },
      { primary: true },
    );
  },
} satisfies Example;
