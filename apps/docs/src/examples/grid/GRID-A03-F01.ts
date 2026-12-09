import { createLocalGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const grid = createLocalGrid({
  rowData: products,
  columnDefs: [{ field: 'sku' }, { field: 'name', headerName: 'Name' }],
  onGridReady: ({ api }) => console.log(api.getDisplayedRowCount()),
});`;

interface Item {
  sku: string;
  name: string;
  category?: string;
  price: number;
  stock: number;
}

const makeRows = (count: number): Item[] =>
  Array.from({ length: count }, (_, i) => ({
    sku: `SKU-${String(i + 1).padStart(4, '0')}`,
    name: `Product ${i + 1}`,
    ...(i % 5 === 3 ? {} : { category: ['Tools', 'Toys', 'Food'][i % 3] }),
    price: 5 + ((i * 7) % 40),
    stock: (i * 3) % 11,
  })) as Item[];

export default {
  featureId: 'GRID-A03-F01',
  title: 'Bind a local array of row objects',
  description:
    'Display a plain in-memory array by mapping columns to object keys.',
  expectedBehavior:
    'One row per element in array order. Missing fields render as empty cells.',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createLocalGrid',
      description: 'Binds rowData and columnDefs to a headless grid.',
    },
    {
      kind: 'Method',
      name: 'getDisplayedRowCount',
      description: 'Counts displayed rows.',
      type: '() => number',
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
    let current: ReturnType<typeof createLocalGrid<Item>> | undefined;
    const make = (count: number, withStock: boolean) => {
      current?.dispose();
      current = createLocalGrid<Item>({
        rowData: makeRows(count),
        columnDefs: [
          { field: 'sku' },
          { field: 'name', headerName: 'Name' },
          { field: 'category', headerName: 'Category' },
          { field: 'price', headerName: 'Price' },
          ...(withStock ? [{ field: 'stock', headerName: 'Stock' }] : []),
        ],
      });
      return current;
    };
    let count = 12;
    let withStock = true;
    const first = make(count, withStock);
    const demo = mountGridDemo(target, {
      grid: first.grid,
      label: 'Products',
      height: 320,
    });
    const status = demo.output('Displayed row count', `${count} rows`, 'Rows');
    const rebuild = () => {
      const api = make(count, withStock);
      demo.setGrid(api.grid);
      status.value = `${api.getDisplayedRowCount()} rows`;
    };
    const slider = demo.input(
      'Row count',
      { type: 'range', min: '0', max: '1000', value: '12' },
      (value) => {
        count = Number(value);
        rebuild();
      },
    );
    slider.setAttribute('aria-valuetext', 'rows');
    demo.toggle('Show stock column', true, (on) => {
      withStock = on;
      rebuild();
    });
    const log = demo.log('Demo console', 'Console');
    demo.button('Log row count', () =>
      log.add(
        `getDisplayedRowCount() = ${current?.getDisplayedRowCount() ?? 0}`,
      ),
    );
  },
} satisfies Example;
