import {
  createGrid,
  type GridFormulaEscapeStrategy,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const rows = ['=1+1', '+1', '-2+3', '@item', '\ttext', -5, '-5'].map(
  (value) => ({ value }),
);
const source = `grid.exportData({ format: 'csv', sanitizeFormulas: true, formulaEscapeStrategy: 'prefixQuote' });`;

export default {
  featureId: 'GRID-A20-F06',
  title: 'Spreadsheet formula protection',
  description: 'Protect text when exporting it to a spreadsheet.',
  expectedBehavior:
    'Formula-like strings are escaped. A negative number keeps its value.',
  controls: [],
  api: [
    { kind: 'Property', name: 'sanitizeFormulas', type: 'boolean' },
    { kind: 'Property', name: 'formulaTriggerChars', type: 'string' },
    {
      kind: 'Property',
      name: 'formulaEscapeStrategy',
      type: 'GridFormulaEscapeStrategy',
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
      rows,
      batching: 'sync',
      getRowId: (_, index) => String(index),
      columns: [{ id: 'value', field: 'value', header: 'Value' }],
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Values',
      editable: [],
      height: 260,
    });
    const warning = demo.output('Formula warning', '', 'Warning');
    warning.setAttribute('role', 'alert');
    const preview = demo.code('Export preview');
    preview.setAttribute('aria-live', 'polite');
    let sanitizeFormulas = true;
    let strategy: GridFormulaEscapeStrategy = 'prefixQuote';
    demo.toggle('Protect formula-like text', true, (on) => {
      sanitizeFormulas = on;
      warning.value = on
        ? ''
        : 'Formula protection is off. Spreadsheet applications can evaluate these values.';
    });
    demo.select(
      'Escape strategy',
      [
        ['prefixQuote', 'Prefix quote'],
        ['prefixSpace', 'Prefix space'],
        ['strip', 'Strip trigger'],
      ],
      (value) => {
        strategy = value as GridFormulaEscapeStrategy;
      },
      'prefixQuote',
    );
    demo.button(
      'Export CSV',
      () => {
        preview.textContent = grid.exportData({
          format: 'csv',
          sanitizeFormulas,
          formulaEscapeStrategy: strategy,
        }).text;
      },
      { primary: true },
    );
  },
} satisfies Example;
