import { createGrid, type CsvDialect } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `grid.exportData({ format: 'csv', csv: { delimiter: ';', decimalSeparator: ',', includeBom: true } });`;
export default {
  featureId: 'GRID-A20-F03',
  title: 'Regional CSV formatting',
  description: 'Tune the CSV dialect and preview its text before downloading.',
  expectedBehavior:
    'The downloaded bytes match the preview and chosen encoding.',
  controls: [],
  api: [{ kind: 'Property', name: 'csv', type: 'CsvDialect' }],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target) {
    const grid = createGrid({
      batching: 'sync',
      rows: [
        { name: 'Élodie', amount: 12.5 },
        { name: 'José', amount: 3.25 },
      ],
      defaultColDef: { sortable: true },
      getRowId: (row) => row.name,
      columns: [
        { id: 'name', field: 'name', header: 'Name' },
        { id: 'amount', field: 'amount', header: 'Amount' },
      ],
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Payments',
      editable: [],
      height: 220,
    });
    const preview = demo.code('Preview');
    preview.setAttribute('role', 'region');
    preview.setAttribute('aria-label', 'CSV preview');
    const state = {
      delimiter: ',',
      quoteMode: 'minimal',
      lineEnding: 'crlf',
      bom: false,
      decimal: '.',
    };
    const dialect = (): CsvDialect => ({
      delimiter: state.delimiter === 'tab' ? '\t' : state.delimiter,
      quoteMode: state.quoteMode as NonNullable<CsvDialect['quoteMode']>,
      includeBom: state.bom,
      lineEnding: state.lineEnding === 'lf' ? '\n' : '\r\n',
      decimalSeparator: state.decimal === ',' ? ',' : '.',
    });
    const update = () => {
      preview.textContent = grid.exportData({
        format: 'csv',
        csv: dialect(),
        download: false,
      }).text;
    };
    demo.select(
      'Delimiter',
      [
        [',', 'Comma'],
        [';', 'Semicolon'],
        ['tab', 'Tab'],
        ['|', 'Pipe'],
      ],
      (value) => {
        state.delimiter = value;
        update();
      },
      ',',
    );
    demo.select(
      'Quote mode',
      [
        ['minimal', 'Minimal'],
        ['all', 'All'],
        ['nonNumeric', 'Nonnumeric'],
      ],
      (value) => {
        state.quoteMode = value;
        update();
      },
      'minimal',
    );
    demo.select(
      'Line ending',
      [
        ['crlf', 'CRLF'],
        ['lf', 'LF'],
      ],
      (value) => {
        state.lineEnding = value;
        update();
      },
      'crlf',
    );
    demo.toggle('Include UTF-8 BOM', false, (on) => {
      state.bom = on;
      update();
    });
    demo.select(
      'Decimal separator',
      [
        ['.', 'Point'],
        [',', 'Comma'],
      ],
      (value) => {
        state.decimal = value;
        update();
      },
      '.',
    );
    demo.button(
      'Export CSV',
      () => {
        grid.exportData({ format: 'csv', csv: dialect() });
      },
      { primary: true },
    );
    update();
  },
} satisfies Example;
