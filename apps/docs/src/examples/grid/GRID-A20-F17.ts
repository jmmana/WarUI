import { createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { describe, sales } from '../../lib/export-demo.js';

const source = `grid.exportData({ format: 'csv', valueMode: 'formatted', locale: 'de-DE', timeZone: 'UTC' });`;

export default {
  featureId: 'GRID-A20-F17',
  title: 'Locale-aware export',
  description:
    'Format amounts and timestamps for a chosen locale and time zone.',
  expectedBehavior:
    'The preview reflects locale separators, digits and dates; XLSX cells stay numeric and date.',
  controls: [],
  api: [
    { kind: 'Property', name: 'exportOptions.locale', type: 'string' },
    { kind: 'Property', name: 'exportOptions.timeZone', type: 'string' },
    {
      kind: 'Property',
      name: 'exportOptions.dateFormat',
      type: 'Intl.DateTimeFormatOptions',
    },
    {
      kind: 'Property',
      name: 'exportOptions.numberFormat',
      type: 'Intl.NumberFormatOptions',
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
    const grid = createGrid({
      rows: sales,
      getRowId: ({ id }) => id,
      batching: 'sync',
      defaultColDef: { sortable: true },
      grouping: { groupBy: ['region'], defaultExpanded: true },
      columns: [
        { id: 'region', field: 'region', header: 'Region', groupable: true },
        { id: 'product', field: 'product', header: 'Product' },
        {
          id: 'amount',
          field: 'amount',
          header: 'Amount',
          aggregate: 'sum',
          exportType: 'number',
        },
        { id: 'margin', field: 'margin', header: 'Margin', aggregate: 'avg' },
        { id: 'when', field: 'when', header: 'Date' },
      ],
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Sales',
      editable: [],
      height: 300,
    });
    const log = demo.code('Export result');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-label', 'Export log');
    let locale = 'de-DE';
    let zone = 'UTC';
    let format = 'csv';
    demo.select(
      'Locale',
      ['en-US', 'de-DE', 'fr-FR', 'ja-JP', 'ar-EG'].map((v) => [v, v] as const),
      (value) => {
        locale = value;
      },
      'de-DE',
    );
    demo.select(
      'Time zone',
      ['UTC', 'America/New_York', 'Asia/Tokyo'].map((v) => [v, v] as const),
      (value) => {
        zone = value;
      },
      'UTC',
    );
    demo.select(
      'Format',
      [
        ['csv', 'csv'],
        ['xlsx', 'xlsx'],
      ],
      (value) => {
        format = value;
      },
      'csv',
    );
    demo.button(
      'Export',
      () => {
        void grid
          .runExport({
            format: format === 'xlsx' ? 'xlsx' : 'csv',
            output: format === 'xlsx' ? 'download' : 'string',
            fileName: 'localized',
            valueMode: 'formatted',
            locale,
            timeZone: zone,
            columns: ['product', 'amount', 'when'],
          })
          .then((result) => {
            log.textContent = result.text ?? describe(result);
            log.lang = locale;
          });
      },
      { primary: true },
    );
  },
} satisfies Example;
