import { createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { describe, sales } from '../../lib/export-demo.js';

const source = `grid.exportData({ format: 'csv', rowGroups: 'include', groupTotals: true, grandTotal: true });`;

export default {
  featureId: 'GRID-A20-F11',
  title: 'Export row groups and totals',
  description:
    'Sales grouped by region with group headers, subtotals, a grand total and outline levels.',
  expectedBehavior:
    'The export contains group header rows, subtotal rows after each group and a final total row.',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'exportOptions.rowGroups',
      type: 'include | flatten',
    },
    { kind: 'Property', name: 'exportOptions.groupTotals', type: 'boolean' },
    { kind: 'Property', name: 'exportOptions.grandTotal', type: 'boolean' },
    { kind: 'Property', name: 'xlsx.outline', type: 'boolean' },
    {
      kind: 'Property',
      name: 'exportOptions.collapsedGroups',
      type: 'expand | respect',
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
    let mode = 'include';
    let totals = true;
    let grand = true;
    let outline = true;
    let respect = false;
    demo.select(
      'Group mode',
      [
        ['include', 'include'],
        ['flatten', 'flatten'],
      ],
      (value) => {
        mode = value;
      },
      'include',
    );
    demo.toggle('Group totals', true, (on) => {
      totals = on;
    });
    demo.toggle('Grand total', true, (on) => {
      grand = on;
    });
    demo.toggle('Outline', true, (on) => {
      outline = on;
    });
    demo.toggle('Respect collapsed state', false, (on) => {
      respect = on;
    });
    const options = () => ({
      rowGroups: mode as 'include' | 'flatten',
      groupTotals: totals,
      grandTotal: grand,
      collapsedGroups: respect ? ('respect' as const) : ('expand' as const),
    });
    demo.button('Preview CSV', () => {
      void grid
        .runExport({ format: 'csv', output: 'string', ...options() })
        .then((result) => {
          log.textContent = result.text ?? '';
        });
    });
    demo.button('Export XLSX', () => {
      void grid
        .runExport({
          format: 'xlsx',
          fileName: 'regions',
          xlsx: { outline },
          ...options(),
        })
        .then((result) => {
          log.textContent = describe(result);
        });
    });
    demo.button('Collapse South', () => {
      grid.collapseGroup(['South']);
      demo.refresh();
    });
    return () => grid.dispose();
  },
} satisfies Example;
