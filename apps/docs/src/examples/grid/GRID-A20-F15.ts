import { createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { describe, sales } from '../../lib/export-demo.js';

const source = `const result = await grid.runExport({ format: 'csv', output: 'blob' });`;

export default {
  featureId: 'GRID-A20-F15',
  title: 'Choose an export output',
  description:
    'Deliver an export as a download, Blob, string or chunk callback.',
  expectedBehavior:
    'blob logs size and MIME type, string shows the text and is rejected for xlsx, download saves the file.',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'exportOptions.output',
      type: 'download | blob | string | callback',
    },
    {
      kind: 'Property',
      name: 'exportOptions.onChunk',
      type: '(chunk, info) => void',
    },
    { kind: 'Property', name: 'exportOptions.mimeType', type: 'string' },
    {
      kind: 'Property',
      name: 'runExport',
      type: '(options) => Promise<ExportResult>',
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
    let output = 'blob';
    let format = 'csv';
    demo.select(
      'Output',
      [
        ['download', 'download'],
        ['blob', 'blob'],
        ['string', 'string'],
        ['callback', 'callback'],
      ],
      (value) => {
        output = value;
      },
      'blob',
    );
    demo.select(
      'Format',
      [
        ['csv', 'csv'],
        ['json', 'json'],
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
        const chunks: number[] = [];
        grid
          .runExport({
            format: format as 'csv',
            output: output as 'blob',
            fileName: 'upload',
            onChunk: (chunk) => {
              chunks.push(chunk.length);
            },
          })
          .then((result) => {
            log.textContent = `${describe(result)}${result.text ? `\n${result.text}` : ''}${chunks.length ? `\nchunks=${chunks.length}` : ''}`;
          })
          .catch((error: unknown) => {
            log.textContent = `Error: ${error instanceof Error ? error.message : String(error)}`;
          });
      },
      { primary: true },
    );
  },
} satisfies Example;
