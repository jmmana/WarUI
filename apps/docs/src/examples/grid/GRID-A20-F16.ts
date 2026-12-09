import { createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { describe, sales } from '../../lib/export-demo.js';

const source = `grid.on('exportStart', (event) => event.preventDefault());`;

export default {
  featureId: 'GRID-A20-F16',
  title: 'Export lifecycle events',
  description:
    'Observe, change, block and cancel exports with lifecycle events.',
  expectedBehavior:
    'The log shows start, progress and complete events; non-admin mode omits the amount column; Block prevents the export.',
  controls: [],
  api: [
    { kind: 'Property', name: 'exportStart', type: 'GridExportStartEvent' },
    {
      kind: 'Property',
      name: 'exportProgress',
      type: 'GridExportProgressEvent',
    },
    {
      kind: 'Property',
      name: 'exportComplete',
      type: 'GridExportCompleteEvent',
    },
    { kind: 'Property', name: 'exportOptions.signal', type: 'AbortSignal' },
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
    const big = createGrid({
      rows: Array.from({ length: 2000 }, (_, index) => ({
        id: index,
        amount: index * 2,
        ssn: `000-${index}`,
      })),
      getRowId: ({ id }) => id,
      batching: 'sync',
      columns: [
        { id: 'id', field: 'id' },
        { id: 'amount', field: 'amount' },
        { id: 'ssn', field: 'ssn', header: 'SSN' },
      ],
    });
    const lines: string[] = [];
    const bar = target.ownerDocument.createElement('progress');
    bar.max = 100;
    bar.value = 0;
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-label', 'Export progress');
    bar.setAttribute('aria-valuenow', '0');
    demo.box('Progress').append(bar);
    const write = (line: string) => {
      lines.push(line);
      log.textContent = lines.join('\n');
    };
    let nonAdmin = false;
    let block = false;
    let controller: AbortController | undefined;
    big.on('exportStart', (event) => {
      write(`exportStart format=${event.format}`);
      if (block) event.preventDefault();
      if (nonAdmin) event.options.columns = ['id', 'amount'];
      event.waitUntil(new Promise((resolve) => setTimeout(resolve, 800)));
    });
    big.on('exportProgress', ({ percent }) => {
      bar.value = percent;
      bar.setAttribute('aria-valuenow', String(percent));
      if (percent % 25 === 0) write(`exportProgress ${percent}%`);
    });
    big.on('exportComplete', (event) =>
      write(`exportComplete rowCount=${event.rowCount} format=${event.format}`),
    );
    big.on('exportError', (event) => {
      if ('reason' in event) write(`exportError reason=${event.reason}`);
    });
    demo.toggle('Simulate non-admin', false, (on) => {
      nonAdmin = on;
    });
    demo.toggle('Block export', false, (on) => {
      block = on;
    });
    demo.button(
      'Export',
      () => {
        lines.length = 0;
        controller = new AbortController();
        big
          .runExport({
            format: 'csv',
            output: 'string',
            signal: controller.signal,
          })
          .then((result) =>
            write(`header: ${result.text?.split('\r\n')[0] ?? ''}`),
          )
          .catch(() => undefined);
      },
      { primary: true },
    );
    demo.button('Cancel export', () => controller?.abort());
  },
} satisfies Example;
