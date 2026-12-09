import { createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { describe, sales } from '../../lib/export-demo.js';

const source = `grid.exportData({ format: 'csv', headerGroups, headerGroupMode: 'flatten', flattenSeparator: ' / ' });`;

export default {
  featureId: 'GRID-A20-F10',
  title: 'Export grouped headers',
  description:
    'Quarter and month header groups exported as merged, repeated or flattened headers.',
  expectedBehavior:
    'XLSX merge shows spanning cells, CSV flatten shows Q1 / Jan, repeat writes the label above each child.',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'exportOptions.headerGroups',
      type: 'ExportHeaderGroup[]',
    },
    {
      kind: 'Property',
      name: 'exportOptions.headerGroupMode',
      type: 'merge | repeat | flatten | omit',
    },
    {
      kind: 'Property',
      name: 'exportOptions.flattenSeparator',
      type: 'string',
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
    const headerGroups = [{ label: 'Q1', children: ['amount', 'margin'] }];
    let format = 'csv';
    let mode = 'flatten';
    let separator = ' / ';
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
    demo.select(
      'Header group mode',
      [
        ['merge', 'merge'],
        ['repeat', 'repeat'],
        ['flatten', 'flatten'],
        ['omit', 'omit'],
      ],
      (value) => {
        mode = value;
      },
      'flatten',
    );
    demo.input('Flatten separator', {}, (value) => {
      separator = value;
    }).value = separator;
    demo.button(
      'Export grouped headers',
      () => {
        void grid
          .runExport({
            format: format === 'xlsx' ? 'xlsx' : 'csv',
            output: format === 'xlsx' ? 'download' : 'string',
            fileName: 'quarters',
            headerGroups,
            headerGroupMode: mode as 'merge',
            flattenSeparator: separator,
          })
          .then((result) => {
            log.textContent = result.text ?? describe(result);
          });
      },
      { primary: true },
    );
    return () => grid.dispose();
  },
} satisfies Example;
