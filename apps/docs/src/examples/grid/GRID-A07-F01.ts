import {
  createGrid,
  resolveColumnDefs,
  type TypedColumnDef,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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
    const doc = target.ownerDocument;
    const orders: Order[] = Array.from({ length: 20 }, (_, i) => ({
      id: i + 1,
      customer: {
        name: `Customer ${i + 1}`,
        address: { city: cities[i % cities.length] ?? 'Madrid' },
      },
      total: 10 * (i + 1),
      status: i % 2 ? 'shipped' : 'open',
    }));
    const check = (label: string, checked: boolean) => {
      const input = doc.createElement('input');
      input.type = 'checkbox';
      input.checked = checked;
      const wrap = doc.createElement('label');
      wrap.append(input, ' ' + label);
      return { input, wrap };
    };
    const ts = check('Show TypeScript source', true);
    const ids = check('Use explicit id', false);
    const extra = doc.createElement('select');
    extra.add(new Option('None', 'none'));
    extra.add(new Option('City', 'city'));
    const extraLabel = doc.createElement('label');
    extraLabel.append('Extra column ', extra);
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Column ids');
    const table = doc.createElement('table');
    table.setAttribute('aria-label', 'Orders');
    const pre = doc.createElement('pre');
    pre.setAttribute('aria-label', 'Source code');
    const update = () => {
      const explicit = ids.input.checked;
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
      if (extra.value === 'city')
        defs.push({ field: 'customer.address.city', header: 'City' });
      const { columns, headers } = resolveColumnDefs<Order>(defs, {
        development: false,
      });
      const grid = createGrid<Order>({
        rows: orders,
        columns,
        batching: 'sync',
        development: false,
      });
      const head = doc.createElement('tr');
      for (const h of headers) {
        const th = doc.createElement('th');
        th.scope = 'col';
        th.textContent = h.header;
        head.append(th);
      }
      const body = grid.getVisibleRows().map((row) => {
        const tr = doc.createElement('tr');
        for (const column of columns) {
          const td = doc.createElement('td');
          td.textContent = String(grid.getCellValue(row, column.id) ?? '');
          tr.append(td);
        }
        return tr;
      });
      table.replaceChildren(head, ...body);
      status.textContent = `Column ids: ${columns.map((c) => c.id).join(', ')}`;
      grid.dispose();
    };
    const source = () => {
      pre.textContent = ts.input.checked ? tsSource : jsSource;
    };
    ids.input.addEventListener('change', update);
    extra.addEventListener('change', update);
    ts.input.addEventListener('change', source);
    target.append(ts.wrap, ids.wrap, extraLabel, status, table, pre);
    update();
    source();
  },
} satisfies Example;
