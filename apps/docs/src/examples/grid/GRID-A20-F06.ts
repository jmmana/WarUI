import {
  createGrid,
  type GridFormulaEscapeStrategy,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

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
  controls: [
    {
      name: 'sanitize',
      label: 'Protect formula-like text',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'strategy',
      label: 'Escape strategy',
      type: 'select',
      default: 'prefixQuote',
      options: [
        { label: 'Prefix quote', value: 'prefixQuote' },
        { label: 'Prefix space', value: 'prefixSpace' },
        { label: 'Strip trigger', value: 'strip' },
      ],
    },
  ],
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
  render(target, values) {
    const doc = target.ownerDocument;
    const grid = createGrid({
      rows,
      getRowId: (_, index) => index,
      columns: [{ id: 'value', field: 'value' }],
    });
    const sanitizeFormulas = values.sanitize === true;
    if (!sanitizeFormulas) {
      const warning = doc.createElement('p');
      warning.setAttribute('role', 'alert');
      warning.textContent =
        'Formula protection is off. Spreadsheet applications can evaluate these values.';
      target.append(warning);
    }
    const preview = doc.createElement('pre');
    preview.setAttribute('aria-live', 'polite');
    target.append(
      action(doc, 'Export CSV', () => {
        preview.textContent = grid.exportData({
          format: 'csv',
          sanitizeFormulas,
          formulaEscapeStrategy: values.strategy as GridFormulaEscapeStrategy,
        }).text;
      }),
      preview,
    );
  },
} satisfies Example;
