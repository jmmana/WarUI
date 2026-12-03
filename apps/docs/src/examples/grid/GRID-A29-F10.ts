import { createGrid, type GridFormulaGuardMode } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const source = `grid.exportData({ format: 'csv', formulaGuard: 'prefix', onExportCellGuarded });`;
export default {
  featureId: 'GRID-A29-F10',
  title: 'Formula protection across spreadsheet formats',
  description: 'Compare prefix-based CSV protection and typed XLSX strings.',
  expectedBehavior:
    'Negative numbers retain their type and formula-like text is reported.',
  controls: [
    {
      name: 'guard',
      label: 'Formula protection',
      type: 'select',
      default: 'default',
      options: [
        { label: 'Format default', value: 'default' },
        { label: 'Prefix', value: 'prefix' },
        { label: 'Typed text', value: 'typed-text' },
        { label: 'Off', value: 'off' },
      ],
    },
    {
      name: 'numeric',
      label: 'Keep amount numeric',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'allow',
      label: 'Allow formulas in notes in XLSX',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    { kind: 'Property', name: 'formulaGuard', type: 'GridFormulaGuardMode' },
    { kind: 'Property', name: 'allowFormulaColumns' },
    { kind: 'Property', name: 'onExportCellGuarded' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(host, values) {
    const doc = host.ownerDocument;
    const rows = [
      {
        note: '=1+1',
        amount: values.numeric ? -42 : '-42',
        phone: '+12025550123',
      },
      { note: '  ＝2', amount: values.numeric ? 5 : '5', phone: '555-0110' },
    ];
    const grid = createGrid({
      rows,
      getRowId: (_, index) => index,
      columns: [
        { id: 'note', field: 'note' },
        { id: 'amount', field: 'amount' },
        { id: 'phone', field: 'phone' },
      ],
    });
    const preview = doc.createElement('pre');
    preview.setAttribute('role', 'region');
    preview.setAttribute('aria-label', 'Spreadsheet export preview');
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    function run(format: 'csv' | 'xlsx') {
      let guarded = 0;
      const options = {
        ...(values.guard !== 'default' && {
          formulaGuard: values.guard as GridFormulaGuardMode,
        }),
        ...(values.allow && { allowFormulaColumns: ['note'] }),
        onExportCellGuarded() {
          guarded++;
        },
      };
      if (format === 'csv') {
        preview.textContent = grid.exportData({
          ...options,
          format: 'csv',
        }).text;
      } else {
        const workbook = grid.exportData({ ...options, format: 'xlsx' });
        preview.textContent = `${workbook.fileName} · ${workbook.bytes.length} bytes`;
      }
      status.textContent = `${guarded} cells guarded`;
    }
    if (values.guard === 'off') {
      const warning = doc.createElement('p');
      warning.setAttribute('role', 'alert');
      warning.textContent =
        'Formula protection is off. Only export trusted data.';
      host.append(warning);
    }
    host.append(
      action(doc, 'Export CSV', () => run('csv')),
      action(doc, 'Export XLSX', () => run('xlsx')),
      status,
      preview,
    );
  },
} satisfies Example;
