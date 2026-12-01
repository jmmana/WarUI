import { createGrid, type JsonDialect } from '@warlockcode/warui-core';
import type { Control, Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const select = (name: string, label: string, keys: string[]): Control => ({
  name,
  label,
  type: 'select',
  default: keys[0] ?? '',
  options: keys.map((value) => ({ value, label: value })),
});
const source = `grid.exportData({ format: 'json', json: { shape: 'objects', includeSchema: true } });`;

export default {
  featureId: 'GRID-A20-F07',
  title: 'Export typed JSON',
  description:
    'Choose the JSON row shape, key names, date format, and schema metadata.',
  expectedBehavior:
    'Objects and arrays preserve numeric, boolean, and null values.',
  controls: [
    select('shape', 'Row shape', ['objects', 'arrays']),
    {
      name: 'schema',
      label: 'Include schema',
      type: 'checkbox',
      default: false,
    },
    select('key', 'Key by', ['field', 'header']),
    select('indent', 'Indent', ['2', '0', '4']),
    select('date', 'Date format', ['iso', 'epoch']),
  ],
  api: [{ kind: 'Property', name: 'json', type: 'JsonDialect' }],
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
        { id: 10, name: 'Ada', paid: true, date: new Date(0), notes: null },
      ],
      getRowId: ({ id }) => id,
      columns: [
        { id: 'id', field: 'id', header: 'Order' },
        { id: 'name', field: 'name', header: 'Customer' },
        { id: 'paid', field: 'paid', header: 'Paid' },
        { id: 'date', field: 'date', header: 'Date' },
        { id: 'notes', field: 'notes', header: 'Notes' },
      ],
    });
    const json: JsonDialect = {
      shape: values.shape === 'arrays' ? 'arrays' : 'objects',
      includeSchema: values.schema === true,
      keyField: values.key === 'header' ? 'header' : 'field',
      dateFormat: values.date === 'epoch' ? 'epoch' : 'iso',
      indent: values.indent === '0' ? 0 : values.indent === '4' ? 4 : 2,
    };
    const preview = doc.createElement('pre');
    preview.setAttribute('aria-label', 'JSON preview');
    preview.setAttribute('role', 'region');
    preview.tabIndex = 0;
    preview.textContent = grid.exportData({
      format: 'json',
      json,
      download: false,
    }).text;
    target.append(
      preview,
      action(doc, 'Export JSON', () => {
        grid.exportData({ format: 'json', json });
      }),
    );
    return () => grid.dispose();
  },
} satisfies Example;
