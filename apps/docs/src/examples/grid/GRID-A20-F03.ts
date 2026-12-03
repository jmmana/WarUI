import { createGrid, type CsvDialect } from '@warlockcode/warui-core';
import type { Example, Control } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const source = `grid.exportData({ format: 'csv', csv: { delimiter: ';', decimalSeparator: ',', includeBom: true } });`;
const controls = [
  {
    name: 'delimiter',
    label: 'Delimiter',
    type: 'select',
    default: ',',
    options: [
      { label: 'Comma', value: ',' },
      { label: 'Semicolon', value: ';' },
      { label: 'Tab', value: 'tab' },
      { label: 'Pipe', value: '|' },
    ],
  },
  {
    name: 'quoteMode',
    label: 'Quote mode',
    type: 'select',
    default: 'minimal',
    options: [
      { label: 'Minimal', value: 'minimal' },
      { label: 'All', value: 'all' },
      { label: 'Nonnumeric', value: 'nonNumeric' },
    ],
  },
  {
    name: 'lineEnding',
    label: 'Line ending',
    type: 'select',
    default: 'crlf',
    options: [
      { label: 'CRLF', value: 'crlf' },
      { label: 'LF', value: 'lf' },
    ],
  },
  { name: 'bom', label: 'Include UTF-8 BOM', type: 'checkbox', default: false },
  {
    name: 'decimal',
    label: 'Decimal separator',
    type: 'select',
    default: '.',
    options: [
      { label: 'Point', value: '.' },
      { label: 'Comma', value: ',' },
    ],
  },
] satisfies Control[];

export default {
  featureId: 'GRID-A20-F03',
  title: 'Regional CSV formatting',
  description: 'Tune the CSV dialect and preview its text before downloading.',
  expectedBehavior:
    'The downloaded bytes match the preview and chosen encoding.',
  controls,
  api: [{ kind: 'Property', name: 'csv', type: 'CsvDialect' }],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const grid = createGrid({
      rows: [
        { name: 'Élodie', amount: 12.5 },
        { name: 'José', amount: 3.25 },
      ],
      getRowId: (row) => row.name,
      columns: [
        { id: 'name', field: 'name' },
        { id: 'amount', field: 'amount' },
      ],
    });
    const csv: CsvDialect = {
      delimiter: values.delimiter === 'tab' ? '\t' : String(values.delimiter),
      quoteMode: values.quoteMode as NonNullable<CsvDialect['quoteMode']>,
      includeBom: values.bom === true,
      lineEnding: values.lineEnding === 'lf' ? '\n' : '\r\n',
      decimalSeparator: values.decimal === ',' ? ',' : '.',
    };
    const preview = doc.createElement('pre');
    preview.setAttribute('role', 'region');
    preview.setAttribute('aria-label', 'CSV preview');
    preview.textContent = grid.exportData({
      format: 'csv',
      csv,
      download: false,
    }).text;
    target.append(
      preview,
      action(doc, 'Export CSV', () => {
        grid.exportData({ format: 'csv', csv });
      }),
    );
    return () => grid.dispose();
  },
} satisfies Example;
