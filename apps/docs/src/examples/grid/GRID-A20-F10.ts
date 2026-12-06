import { createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';
import { describe, logPanel, sales } from '../../lib/export-demo.js';

const source = `grid.exportData({ format: 'csv', headerGroups, headerGroupMode: 'flatten', flattenSeparator: ' / ' });`;

export default {
  featureId: 'GRID-A20-F10',
  title: 'Export grouped headers',
  description:
    'Quarter and month header groups exported as merged, repeated or flattened headers.',
  expectedBehavior:
    'XLSX merge shows spanning cells, CSV flatten shows Q1 / Jan, repeat writes the label above each child.',
  controls: [
    { name: 'format', label: 'Format', type: 'select', default: 'csv', options: [{ label: 'csv', value: 'csv' }, { label: 'xlsx', value: 'xlsx' }] },
    { name: 'mode', label: 'Header group mode', type: 'select', default: 'flatten', options: [{ label: 'merge', value: 'merge' }, { label: 'repeat', value: 'repeat' }, { label: 'flatten', value: 'flatten' }, { label: 'omit', value: 'omit' }] },
    { name: 'separator', label: 'Flatten separator', type: 'text', default: ' / ' },
  ],
  api: [
    { kind: 'Property', name: 'exportOptions.headerGroups', type: 'ExportHeaderGroup[]' },
    { kind: 'Property', name: 'exportOptions.headerGroupMode', type: 'merge | repeat | flatten | omit' },
    { kind: 'Property', name: 'exportOptions.flattenSeparator', type: 'string' },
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
    const headerGroups = [
      { label: 'Q1', children: ['amount', 'margin'] },
    ];
    target.append(
      log,
      action(doc, 'Export grouped headers', () => {
        void grid
          .runExport({
            format: values.format === 'xlsx' ? 'xlsx' : 'csv',
            output: values.format === 'xlsx' ? 'download' : 'string',
            fileName: 'quarters',
            headerGroups,
            headerGroupMode: values.mode as 'merge',
            flattenSeparator: String(values.separator),
          })
          .then((result) => {
            log.textContent = result.text ?? describe(result);
          });
      }),
    );
    return () => grid.dispose();
  },
} satisfies Example;
