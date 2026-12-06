import { createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';
import { describe, logPanel, sales } from '../../lib/export-demo.js';

const source = `grid.exportData({ format: 'xlsx', xlsx: { freezeHeader: true, autoWidth: true, headerStyle: 'accent' } });`;

export default {
  featureId: 'GRID-A20-F09',
  title: 'Format an Excel report',
  description:
    'Export sales with number formats, header styles, widths and a frozen header.',
  expectedBehavior:
    'The workbook reflects each choice and negative margins are red when mirroring is on.',
  controls: [
    { name: 'autoWidth', label: 'Auto width', type: 'checkbox', default: true },
    { name: 'freeze', label: 'Freeze header', type: 'checkbox', default: true },
    { name: 'preset', label: 'Header style preset', type: 'select', default: 'accent', options: [{ label: 'bold', value: 'bold' }, { label: 'accent', value: 'accent' }, { label: 'subtle', value: 'subtle' }] },
    { name: 'mirror', label: 'Mirror conditional styles', type: 'checkbox', default: true },
    { name: 'currency', label: 'Currency format', type: 'text', default: '$#,##0.00' },
  ],
  api: [
    { kind: 'Property', name: 'xlsx.headerStyle', type: 'XlsxCellStyle | preset' },
    { kind: 'Property', name: 'xlsx.autoWidth', type: 'boolean | { min, max }' },
    { kind: 'Property', name: 'xlsx.freezeHeader', type: 'boolean' },
    { kind: 'Property', name: 'column.exportNumberFormat', type: 'string' },
    { kind: 'Property', name: 'exportCellStyle', type: '(context) => XlsxCellStyle' },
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
      action(doc, 'Export formatted XLSX', () => {
        const columns = grid.getColumns().map((column) =>
          column.id === 'amount'
            ? { ...column, exportNumberFormat: String(values.currency) }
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
            autoWidth: values.autoWidth === true,
            freezeHeader: values.freeze === true,
            headerStyle: values.preset as 'bold' | 'accent' | 'subtle',
          },
          ...(values.mirror === true && {
            exportCellStyle: ({ column, value }) =>
              column.id === 'margin' && typeof value === 'number' && value < 0
                ? { font: { color: '#C00000', bold: true } }
                : undefined,
          }),
        });
        styled.dispose();
        log.textContent = `Downloaded ${file.fileName}`;
      }),
    );
    return () => grid.dispose();
  },
} satisfies Example;
