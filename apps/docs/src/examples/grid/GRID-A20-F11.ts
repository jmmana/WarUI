import { createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';
import { describe, logPanel, sales } from '../../lib/export-demo.js';

const source = `grid.exportData({ format: 'csv', rowGroups: 'include', groupTotals: true, grandTotal: true });`;

export default {
  featureId: 'GRID-A20-F11',
  title: 'Export row groups and totals',
  description:
    'Sales grouped by region with group headers, subtotals, a grand total and outline levels.',
  expectedBehavior:
    'The export contains group header rows, subtotal rows after each group and a final total row.',
  controls: [
    { name: 'mode', label: 'Group mode', type: 'select', default: 'include', options: [{ label: 'include', value: 'include' }, { label: 'flatten', value: 'flatten' }] },
    { name: 'totals', label: 'Group totals', type: 'checkbox', default: true },
    { name: 'grand', label: 'Grand total', type: 'checkbox', default: true },
    { name: 'outline', label: 'Outline', type: 'checkbox', default: true },
    { name: 'respect', label: 'Respect collapsed state', type: 'checkbox', default: false },
  ],
  api: [
    { kind: 'Property', name: 'exportOptions.rowGroups', type: 'include | flatten' },
    { kind: 'Property', name: 'exportOptions.groupTotals', type: 'boolean' },
    { kind: 'Property', name: 'exportOptions.grandTotal', type: 'boolean' },
    { kind: 'Property', name: 'xlsx.outline', type: 'boolean' },
    { kind: 'Property', name: 'exportOptions.collapsedGroups', type: 'expand | respect' },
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
    const options = () => ({
      rowGroups: values.mode as 'include' | 'flatten',
      groupTotals: values.totals === true,
      grandTotal: values.grand === true,
      collapsedGroups: values.respect === true ? ('respect' as const) : ('expand' as const),
    });
    target.append(
      log,
      action(doc, 'Preview CSV', () => {
        void grid
          .runExport({ format: 'csv', output: 'string', ...options() })
          .then((result) => {
            log.textContent = result.text ?? '';
          });
      }),
      action(doc, 'Export XLSX', () => {
        void grid
          .runExport({
            format: 'xlsx',
            fileName: 'regions',
            xlsx: { outline: values.outline === true },
            ...options(),
          })
          .then((result) => {
            log.textContent = describe(result);
          });
      }),
      action(doc, 'Collapse South', () => grid.collapseGroup(['South'])),
    );
    return () => grid.dispose();
  },
} satisfies Example;
