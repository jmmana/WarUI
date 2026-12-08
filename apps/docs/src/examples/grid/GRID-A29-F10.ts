import { createGrid, type GridFormulaGuardMode } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Entry {
  id: string;
  note: string;
  amount: number | string;
  phone: string;
}

const source = `grid.exportData({ format: 'csv', formulaGuard: 'prefix', onExportCellGuarded });`;
export default {
  featureId: 'GRID-A29-F10',
  title: 'Formula protection across spreadsheet formats',
  description: 'Compare prefix-based CSV protection and typed XLSX strings.',
  expectedBehavior:
    'Negative numbers retain their type and formula-like text is reported.',
  controls: [],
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
  render(target) {
    const doc = target.ownerDocument;
    let guard = 'default';
    let numeric = true;
    let allow = false;
    const makeRows = (): Entry[] => [
      {
        id: '0',
        note: '=1+1',
        amount: numeric ? -42 : '-42',
        phone: '+12025550123',
      },
      { id: '1', note: '  ＝2', amount: numeric ? 5 : '5', phone: '555-0110' },
    ];
    const build = () =>
      createGrid<Entry>({
        batching: 'sync',
        getRowId: (row) => row.id,
        defaultColDef: { sortable: true },
        rows: makeRows(),
        columns: [
          { id: 'note', field: 'note', header: 'Note' },
          { id: 'amount', field: 'amount', header: 'Amount' },
          { id: 'phone', field: 'phone', header: 'Phone' },
        ],
      });
    let grid = build();
    const demo = mountGridDemo<Entry>(target, {
      grid,
      label: 'Spreadsheet rows',
      height: 200,
      selection: 'single',
      editable: [],
      hideStatus: true,
    });
    const status = demo.output('Guard status', '', 'Export');
    const preview = demo.code('Spreadsheet export preview');
    const warning = doc.createElement('p');
    warning.setAttribute('role', 'alert');
    warning.textContent =
      'Formula protection is off. Only export trusted data.';
    warning.hidden = true;
    demo.box('Export').append(warning);

    function run(format: 'csv' | 'xlsx') {
      let guarded = 0;
      const options = {
        ...(guard !== 'default' && {
          formulaGuard: guard as GridFormulaGuardMode,
        }),
        ...(allow && { allowFormulaColumns: ['note'] }),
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
        preview.textContent = `${workbook.fileName} \u00b7 ${workbook.bytes.length} bytes`;
      }
      status.value = `${guarded} cells guarded`;
    }
    demo.select(
      'Formula protection',
      [
        ['default', 'Format default'],
        ['prefix', 'Prefix'],
        ['typed-text', 'Typed text'],
        ['off', 'Off'],
      ],
      (value) => {
        guard = value;
        warning.hidden = value !== 'off';
      },
      guard,
    );
    demo.toggle('Keep amount numeric', true, (on) => {
      numeric = on;
      const previous = grid;
      grid = build();
      demo.setGrid(grid);
      previous.dispose();
    });
    demo.toggle('Allow formulas in notes in XLSX', false, (on) => {
      allow = on;
    });
    demo.button('Export CSV', () => run('csv'));
    demo.button('Export XLSX', () => run('xlsx'));
  },
} satisfies Example;
