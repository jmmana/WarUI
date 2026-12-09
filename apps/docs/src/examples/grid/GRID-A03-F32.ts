import { createGrid, createPrimitiveSource } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const list = createPrimitiveSource({
  primitiveSource: ['North', 'South', 'North'],
  valueColumn: 'region',
  getItemKey: (v, i) => 'r' + i,
});
grid.setRows(list.toRows()); // rows are { __key, region }`;

export default {
  featureId: 'GRID-A03-F32',
  title: 'Primitive list binding',
  description:
    'Show a list of strings or numbers; identity is the key, not the value.',
  expectedBehavior:
    'Equal entries with different keys are selected independently. Reordering keeps the selected item. A wrong item type reports an error at its entry.',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'primitiveSource',
      description: 'The list of primitive values.',
    },
    {
      kind: 'Property',
      name: 'valueColumn',
      description: 'Column that shows the value.',
    },
    {
      kind: 'Method',
      name: 'getItemKey',
      description: 'Key of an entry, independent of its value.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const list = createPrimitiveSource<string>({
      primitiveSource: ['North', 'South', 'North'],
      valueColumn: 'region',
    });
    type Entry = { key: string; value: string; description: string };
    const entries = (): Entry[] =>
      list.items.map((item) => ({
        key: item.key,
        value: String(item.value),
        description: list.describe(item.key),
      }));
    const grid = createGrid<Entry>({
      batching: 'sync',
      rows: entries(),
      columns: [
        { id: 'value', field: 'value', header: 'Region', width: 160 },
        {
          id: 'description',
          field: 'description',
          header: 'Description',
          width: 260,
        },
      ],
      getRowId: (row) => row.key,
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Region entries',
      selection: 'single',
      rowId: (row) => row.key,
      editable: [],
      height: 240,
    });
    const status = demo.output('List status', '', 'List status');
    const sync = () => grid.setRows(entries());
    grid.subscribe(
      (s) => s.selection,
      () => {
        const id = grid.getState().selection.rowIds[0];
        if (id) status.value = `Selected ${list.describe(id)}`;
      },
    );
    demo.button('Add duplicate', () => {
      const item = list.add('North');
      sync();
      status.value = `Added ${list.describe(item.key)}`;
    });
    demo.button('Reverse order', () => {
      list.reorder(list.items.map((i) => i.key).reverse());
      sync();
      status.value = 'Reversed';
    });
    demo.button('Check a number entry', () => {
      const typed = createPrimitiveSource<unknown>({
        primitiveSource: ['a', 5],
        itemType: 'string',
      });
      status.value = `Binding error at entry ${typed.errors[0]?.index}: ${typed.errors[0]?.message}`;
    });
  },
} satisfies Example;
