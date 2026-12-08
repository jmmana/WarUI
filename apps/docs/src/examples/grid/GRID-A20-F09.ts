import { createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import { describe, sales } from '../../lib/export-demo.js';

const source = `grid.exportData({ format: 'xlsx', xlsx: { freezeHeader: true, autoWidth: true, headerStyle: 'accent' } });`;

export default {
  featureId: 'GRID-A20-F09',
  title: 'Format an Excel report',
  description:
    'Export sales with number formats, header styles, widths and a frozen header.',
  expectedBehavior:
    'The workbook reflects each choice and negative margins are red when mirroring is on.',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'xlsx.headerStyle',
      type: 'XlsxCellStyle | preset',
    },
    {
      kind: 'Property',
      name: 'xlsx.autoWidth',
      type: 'boolean | { min, max }',
    },
    { kind: 'Property', name: 'xlsx.freezeHeader', type: 'boolean' },
    { kind: 'Property', name: 'column.exportNumberFormat', type: 'string' },
    {
      kind: 'Property',
      name: 'exportCellStyle',
      type: '(context) => XlsxCellStyle',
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
    let autoWidth = true;
    let freeze = true;
    let preset = 'accent';
    let mirror = true;
    let currency = '$#,##0.00';
    demo.toggle('Auto width', true, (on) => {
      autoWidth = on;
    });
    demo.toggle('Freeze header', true, (on) => {
      freeze = on;
    });
    demo.select(
      'Header style preset',
      [
        ['bold', 'bold'],
        ['accent', 'accent'],
        ['subtle', 'subtle'],
      ],
      (value) => {
        preset = value;
      },
      'accent',
    );
    demo.toggle('Mirror conditional styles', true, (on) => {
      mirror = on;
    });
    demo.input('Currency format', {}, (value) => {
      currency = value;
    }).value = currency;
    demo.button(
      'Export formatted XLSX',
      () => {
        const columns = grid
          .getColumns()
          .map((column) =>
            column.id === 'amount'
              ? { ...column, exportNumberFormat: currency }
              : column,
          );
        const styled = createGrid({
          rows: sales,
          batching: 'sync',
          columns,
        });
        const file = styled.exportData({
          format: 'xlsx',
          fileName: 'sales',
          xlsx: {
            autoWidth,
            freezeHeader: freeze,
            headerStyle: preset as 'bold' | 'accent' | 'subtle',
          },
          ...(mirror && {
            exportCellStyle: ({ column, value }) =>
              column.id === 'margin' && typeof value === 'number' && value < 0
                ? { font: { color: '#C00000', bold: true } }
                : undefined,
          }),
        });
        styled.dispose();
        log.textContent = `Downloaded ${file.fileName}`;
      },
      { primary: true },
    );
    return () => grid.dispose();
  },
} satisfies Example;
