import { createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';
import { describe, logPanel, sales } from '../../lib/export-demo.js';

const source = `grid.exportData({ format: 'csv', valueMode: 'formatted', locale: 'de-DE', timeZone: 'UTC' });`;

export default {
  featureId: 'GRID-A20-F17',
  title: 'Locale-aware export',
  description:
    'Format amounts and timestamps for a chosen locale and time zone.',
  expectedBehavior:
    'The preview reflects locale separators, digits and dates; XLSX cells stay numeric and date.',
  controls: [
    { name: 'locale', label: 'Locale', type: 'select', default: 'de-DE', options: [{ label: 'en-US', value: 'en-US' }, { label: 'de-DE', value: 'de-DE' }, { label: 'fr-FR', value: 'fr-FR' }, { label: 'ja-JP', value: 'ja-JP' }, { label: 'ar-EG', value: 'ar-EG' }] },
    { name: 'zone', label: 'Time zone', type: 'select', default: 'UTC', options: [{ label: 'UTC', value: 'UTC' }, { label: 'America/New_York', value: 'America/New_York' }, { label: 'Asia/Tokyo', value: 'Asia/Tokyo' }] },
    { name: 'format', label: 'Format', type: 'select', default: 'csv', options: [{ label: 'csv', value: 'csv' }, { label: 'xlsx', value: 'xlsx' }] },
  ],
  api: [
    { kind: 'Property', name: 'exportOptions.locale', type: 'string' },
    { kind: 'Property', name: 'exportOptions.timeZone', type: 'string' },
    { kind: 'Property', name: 'exportOptions.dateFormat', type: 'Intl.DateTimeFormatOptions' },
    { kind: 'Property', name: 'exportOptions.numberFormat', type: 'Intl.NumberFormatOptions' },
  ],
  sources: { html: source, react: source, angular: source, vue: source, blazor: source },
  render(target, values) {
    const doc = target.ownerDocument;
    const log = logPanel(doc, 'Export log');
    const grid = createGrid({
      rows: sales,
      getRowId: ({ id }) => id,
      batching: 'sync',
      grouping: { groupBy: ['region'], defaultExpanded: true },
      columns: [
        { id: 'region', field: 'region', header: 'Region', groupable: true },
        { id: 'product', field: 'product', header: 'Product' },
        { id: 'amount', field: 'amount', header: 'Amount', aggregate: 'sum', exportType: 'number' },
        { id: 'margin', field: 'margin', header: 'Margin', aggregate: 'avg' },
        { id: 'when', field: 'when', header: 'Date' },
      ],
    });
    target.append(
      log,
      action(doc, 'Export', () => {
        void grid
          .runExport({
            format: values.format === 'xlsx' ? 'xlsx' : 'csv',
            output: values.format === 'xlsx' ? 'download' : 'string',
            fileName: 'localized',
            valueMode: 'formatted',
            locale: String(values.locale),
            timeZone: String(values.zone),
            columns: ['product', 'amount', 'when'],
          })
          .then((result) => {
            log.textContent = result.text ?? describe(result);
            log.lang = String(values.locale);
          });
      }),
    );
    return () => grid.dispose();
  },
} satisfies Example;
