import { createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';
import { describe, logPanel, sales } from '../../lib/export-demo.js';

const source = `grid.exportData({ format: 'xlsx', groupTotals: true, grandTotal: true, xlsx: { totalsAsFormulas: true } });`;

export default {
  featureId: 'GRID-A20-F12',
  title: 'Live formulas in totals',
  description:
    'Subtotal and total cells written as formulas with cached values.',
  expectedBehavior:
    'Total cells contain range formulas plus cached values; the custom aggregate stays static and is reported.',
  controls: [
    { name: 'formulas', label: 'Totals as formulas', type: 'checkbox', default: true },
    { name: 'format', label: 'Format', type: 'select', default: 'xlsx', options: [{ label: 'xlsx', value: 'xlsx' }, { label: 'csv (formulas disabled)', value: 'csv (formulas disabled)' }] },
  ],
  api: [
    { kind: 'Property', name: 'xlsx.totalsAsFormulas', type: 'boolean' },
    { kind: 'Property', name: 'column.exportFormula', type: '(context) => string' },
    { kind: 'Property', name: 'exportOptions.formulaFallback', type: 'value | blank' },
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
    const note = doc.createElement('p');
    note.id = 'format-note';
    note.textContent = 'Formulas are written only for XLSX. Other formats are disabled.';
    const exporter = createGrid({
      rows: sales,
      batching: 'sync',
      grouping: { groupBy: ['region'], defaultExpanded: true },
      columns: [
        { id: 'region', field: 'region', groupable: true },
        { id: 'amount', field: 'amount', aggregate: 'sum' },
        { id: 'margin', field: 'margin', aggregate: 'avg' },
        { id: 'product', field: 'product', exportAggregate: (items) => items.length * 10 },
      ],
    });
    const button = action(doc, 'Export XLSX with totals', () => {
      void exporter
        .runExport({
          format: 'xlsx',
          fileName: 'forecast',
          rowGroups: 'include',
          groupTotals: true,
          grandTotal: true,
          xlsx: { totalsAsFormulas: values.formulas === true },
        })
        .then((result) => {
          log.textContent = `${describe(result)} fallback=${result.warnings.filter((w) => w.code === 'formula-fallback').map((w) => w.columnId).join(',')}`;
        });
    });
    if (String(values.format) !== 'xlsx') {
      button.setAttribute('aria-disabled', 'true');
      button.setAttribute('aria-describedby', 'format-note');
      button.disabled = true;
    }
    target.append(note, log, button);
    return () => {
      exporter.dispose();
      grid.dispose();
    };
    return () => grid.dispose();
  },
} satisfies Example;
