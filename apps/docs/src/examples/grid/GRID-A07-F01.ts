import {
  createGrid,
  resolveColumnDefs,
  type TypedColumnDef,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Order {
  id: number;
  customer: { name: string; address: { city: string } };
  total: number;
  status: 'open' | 'shipped';
}

const tsSource = `interface Order {
  id: number;
  customer: { name: string; address: { city: string } };
  total: number;
  status: 'open' | 'shipped';
}
const { columns } = resolveColumnDefs<Order>([
  { field: 'id', header: 'Id' },
  { field: 'customer.name', header: 'Customer' },
  { field: 'total', header: 'Total', valueGetter: ({ row }) => row.total },
  // @ts-expect-error Type '"totl"' is not assignable to type FieldPath<Order>
  { field: 'totl' },
]);`;

const jsSource = `const { columns } = resolveColumnDefs([
  { field: 'id', header: 'Id' },
  { field: 'customer.name', header: 'Customer' },
  { field: 'total', header: 'Total', valueGetter: ({ row }) => row.total },
]);`;

const cities = ['Madrid', 'Lisbon', 'Paris', 'Rome'];

export default {
  featureId: 'GRID-A07-F01',
  title: 'Typed column definitions',
  description:
    'Column definitions are generic over the row type, so a mistyped field fails at compile time.',
  expectedBehavior:
    'Switching the source language changes only the displayed code. Adding the nested-path column renders the city values. The TypeScript source shows the compile error for an invalid field.',
  controls: [],
  api: [
    {
      kind: 'Type',
      name: 'TypedColumnDef',
      description: 'Column definition generic over the row type.',
    },
    {
      kind: 'Type',
      name: 'FieldPath',
      description: 'Keys and nested dot paths of a row, up to depth 4.',
    },
    {
      kind: 'Function',
      name: 'resolveColumnDefs',
      description: 'Derives ids, warns and builds grid columns and headers.',
    },
  ],
  sources: {
    html: tsSource,
    react: tsSource,
    angular: tsSource,
    vue: tsSource,
    blazor: '// JavaScript interop module\n' + jsSource,
  },
  render(target) {
    const orders: Order[] = Array.from({ length: 500 }, (_, i) => ({
      id: i + 1,
      customer: {
        name: `Customer ${i + 1}`,
        address: { city: cities[i % cities.length] ?? 'Madrid' },
      },
      total: 10 * (i + 1),
      status: i % 2 ? 'shipped' : 'open',
    }));
    let explicit = false;
    let withCity = false;
    const build = () => {
      const defs: TypedColumnDef<Order>[] = [
        { ...(explicit && { id: 'order-id' }), field: 'id', header: 'Id' },
        {
          ...(explicit && { id: 'customer-name' }),
          field: 'customer.name',
          header: 'Customer',
        },
        {
          ...(explicit && { id: 'order-total' }),
          field: 'total',
          header: 'Total',
        },
        {
          ...(explicit && { id: 'order-status' }),
          field: 'status',
          header: 'Status',
        },
      ];
      if (withCity)
        defs.push({ field: 'customer.address.city', header: 'City' });
      const { columns, headers } = resolveColumnDefs<Order>(defs, {
        development: false,
      });
      const grid = createGrid<Order>({
        rows: orders,
        columns: columns.map((column, i) => ({
          ...column,
          header: headers[i]?.header ?? column.id,
          width: 170,
        })),
        batching: 'sync',
        development: false,
        defaultColDef: { sortable: true },
      });
      return { grid, ids: columns.map((c) => c.id) };
    };
    const first = build();
    const demo = mountGridDemo(target, {
      grid: first.grid,
      label: 'Orders',
      selection: 'none',
    });
    const status = demo.output(
      'Column ids',
      `Column ids: ${first.ids.join(', ')}`,
      'Column ids',
    );
    const update = () => {
      demo.grid.dispose();
      const next = build();
      demo.setGrid(next.grid);
      status.value = `Column ids: ${next.ids.join(', ')}`;
    };
    demo.toggle('Show TypeScript source', true, (on) => {
      pre.textContent = on ? tsSource : jsSource;
    });
    demo.toggle('Use explicit id', false, (on) => {
      explicit = on;
      update();
    });
    demo.select(
      'Extra column',
      [
        ['none', 'None'],
        ['city', 'City'],
      ],
      (value) => {
        withCity = value === 'city';
        update();
      },
    );
    const pre = demo.code('Source code');
    pre.setAttribute('aria-label', 'Source code');
    pre.textContent = tsSource;
  },
} satisfies Example;
