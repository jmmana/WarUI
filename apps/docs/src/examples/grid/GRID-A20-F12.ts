import { createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { describe, sales } from '../../lib/export-demo.js';

const source = `grid.exportData({ format: 'xlsx', groupTotals: true, grandTotal: true, xlsx: { totalsAsFormulas: true } });`;

export default {
  featureId: 'GRID-A20-F12',
  title: 'Live formulas in totals',
  description:
    'Subtotal and total cells written as formulas with cached values.',
  expectedBehavior:
    'Total cells contain range formulas plus cached values; the custom aggregate stays static and is reported.',
  controls: [],
  api: [
    { kind: 'Property', name: 'xlsx.totalsAsFormulas', type: 'boolean' },
    {
      kind: 'Property',
      name: 'column.exportFormula',
      type: '(context) => string',
    },
    {
      kind: 'Property',
      name: 'exportOptions.formulaFallback',
      type: 'value | blank',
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
    const note = demo.output(
      'Note',
      'Formulas are written only for XLSX. Other formats are disabled.',
      'Formula support',
    );
    note.id = 'format-note';
    const exporter = createGrid({
      rows: sales,
      batching: 'sync',
      grouping: { groupBy: ['region'], defaultExpanded: true },
      columns: [
        { id: 'region', field: 'region', groupable: true },
        { id: 'amount', field: 'amount', aggregate: 'sum' },
        { id: 'margin', field: 'margin', aggregate: 'avg' },
        {
          id: 'product',
          field: 'product',
          exportAggregate: (items) => items.length * 10,
        },
      ],
    });
    let formulas = true;
    demo.toggle('Totals as formulas', true, (on) => {
      formulas = on;
    });
    const button = demo.button(
      'Export XLSX with totals',
      () => {
        void exporter
          .runExport({
            format: 'xlsx',
            fileName: 'forecast',
            rowGroups: 'include',
            groupTotals: true,
            grandTotal: true,
            xlsx: { totalsAsFormulas: formulas },
          })
          .then((result) => {
            log.textContent = `${describe(result)} fallback=${result.warnings
              .filter((w) => w.code === 'formula-fallback')
              .map((w) => w.columnId)
              .join(',')}`;
          });
      },
      { primary: true },
    );
    demo.select(
      'Format',
      [
        ['xlsx', 'xlsx'],
        ['csv (formulas disabled)', 'csv (formulas disabled)'],
      ],
      (value) => {
        const off = value !== 'xlsx';
        button.setAttribute('aria-disabled', String(off));
        if (off) button.setAttribute('aria-describedby', 'format-note');
        else button.removeAttribute('aria-describedby');
        button.disabled = off;
      },
      'xlsx',
    );
    return () => {
      exporter.dispose();
      grid.dispose();
    };
  },
} satisfies Example;
