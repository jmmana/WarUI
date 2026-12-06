import { createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';
import { describe, logPanel, sales } from '../../lib/export-demo.js';

const source = `const result = await grid.runExport({ format: 'csv', output: 'blob' });`;

export default {
  featureId: 'GRID-A20-F15',
  title: 'Choose an export output',
  description:
    'Deliver an export as a download, Blob, string or chunk callback.',
  expectedBehavior:
    'blob logs size and MIME type, string shows the text and is rejected for xlsx, download saves the file.',
  controls: [
    { name: 'output', label: 'Output', type: 'select', default: 'blob', options: [{ label: 'download', value: 'download' }, { label: 'blob', value: 'blob' }, { label: 'string', value: 'string' }, { label: 'callback', value: 'callback' }] },
    { name: 'format', label: 'Format', type: 'select', default: 'csv', options: [{ label: 'csv', value: 'csv' }, { label: 'json', value: 'json' }, { label: 'xlsx', value: 'xlsx' }] },
  ],
  api: [
    { kind: 'Property', name: 'exportOptions.output', type: 'download | blob | string | callback' },
    { kind: 'Property', name: 'exportOptions.onChunk', type: '(chunk, info) => void' },
    { kind: 'Property', name: 'exportOptions.mimeType', type: 'string' },
    { kind: 'Property', name: 'runExport', type: '(options) => Promise<ExportResult>' },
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
        const chunks: number[] = [];
        grid
          .runExport({
            format: values.format as 'csv',
            output: values.output as 'blob',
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
      }),
    );
    return () => grid.dispose();
  },
} satisfies Example;
