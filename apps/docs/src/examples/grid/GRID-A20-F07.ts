import { createGrid, type JsonDialect } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `grid.exportData({ format: 'json', json: { shape: 'objects', includeSchema: true } });`;

export default {
  featureId: 'GRID-A20-F07',
  title: 'Export typed JSON',
  description:
    'Choose the JSON row shape, key names, date format, and schema metadata.',
  expectedBehavior:
    'Objects and arrays preserve numeric, boolean, and null values.',
  controls: [],
  api: [{ kind: 'Property', name: 'json', type: 'JsonDialect' }],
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
        { id: 10, name: 'Ada', paid: true, date: new Date(0), notes: null },
      ],
      getRowId: ({ id }) => String(id),
      columns: [
        { id: 'id', field: 'id', header: 'Order' },
        { id: 'name', field: 'name', header: 'Customer' },
        { id: 'paid', field: 'paid', header: 'Paid' },
        { id: 'date', field: 'date', header: 'Date' },
        { id: 'notes', field: 'notes', header: 'Notes' },
      ],
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Orders',
      editable: [],
      selection: 'single',
      height: 160,
    });
    const preview = demo.code('Preview');
    preview.setAttribute('role', 'region');
    preview.setAttribute('aria-label', 'JSON preview');
    const state = {
      shape: 'objects',
      schema: false,
      key: 'field',
      indent: '2',
      date: 'iso',
    };
    const dialect = (): JsonDialect => ({
      shape: state.shape === 'arrays' ? 'arrays' : 'objects',
      includeSchema: state.schema,
      keyField: state.key === 'header' ? 'header' : 'field',
      dateFormat: state.date === 'epoch' ? 'epoch' : 'iso',
      indent: state.indent === '0' ? 0 : state.indent === '4' ? 4 : 2,
    });
    const update = () => {
      preview.textContent = grid.exportData({
        format: 'json',
        json: dialect(),
        download: false,
      }).text;
    };
    const choose = (
      label: string,
      key: 'shape' | 'key' | 'indent' | 'date',
      keys: string[],
    ) =>
      demo.select(
        label,
        keys.map((value) => [value, value] as const),
        (value) => {
          state[key] = value;
          update();
        },
        keys[0],
      );
    choose('Row shape', 'shape', ['objects', 'arrays']);
    demo.toggle('Include schema', false, (on) => {
      state.schema = on;
      update();
    });
    choose('Key by', 'key', ['field', 'header']);
    choose('Indent', 'indent', ['2', '0', '4']);
    choose('Date format', 'date', ['iso', 'epoch']);
    demo.button(
      'Export JSON',
      () => {
        grid.exportData({ format: 'json', json: dialect() });
      },
      { primary: true },
    );
    update();
  },
} satisfies Example;
