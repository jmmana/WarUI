import { createGrid, createValueGetters } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const vg = createValueGetters({
  context: { tax: 0 },
  columns: [
    { id: 'subtotal', valueGetter: ({ data }) => data.qty * data.unitPrice - data.discount },
    { id: 'total', valueGetter: ({ getValue, context }) => getValue('subtotal') * (1 + context.tax / 100) },
  ],
});
const grid = createGrid({ rows, columns: [...fields, ...vg.columnDefs()] });
vg.attach(grid);
vg.setContext({ tax: 10 });
vg.refreshCells();`;

interface Order {
  id: string;
  qty: number;
  unitPrice: number;
  discount: number;
}
interface Ctx {
  tax: number;
  discount: boolean;
}

export default {
  featureId: 'GRID-A03-F12',
  title: 'Value getters',
  description:
    'A Total column is computed from the whole row and the grid context. Sorting uses the computed value.',
  expectedBehavior:
    'Total displays the computed value and sorts numerically. Changing qty updates Total on refresh. Changing the tax rate in the context recomputes all Totals.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columnDef.valueGetter',
      description: 'Receives data, node, colDef, getValue and context.',
    },
    {
      kind: 'Method',
      name: 'getValue',
      description: 'Value of another column of the same row.',
    },
    {
      kind: 'Method',
      name: 'refreshCells',
      description: 'Recomputes values after a context change.',
    },
    {
      kind: 'Method',
      name: 'api.getCellValue',
      description: 'Returns the computed value.',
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
    const orders: Order[] = [
      { id: 'A', qty: 2, unitPrice: 10, discount: 1 },
      { id: 'B', qty: 1, unitPrice: 5, discount: 0 },
      { id: 'C', qty: 3, unitPrice: 4, discount: 2 },
    ];
    const vg = createValueGetters<Order, Ctx>({
      context: { tax: 0, discount: true },
      columns: [
        {
          id: 'subtotal',
          valueGetter: ({ data, context }) =>
            data.qty * data.unitPrice - (context.discount ? data.discount : 0),
        },
        {
          id: 'total',
          valueGetter: ({ getValue, context }) =>
            Math.round(
              (getValue('subtotal') as number) * (1 + context.tax / 100) * 100,
            ) / 100,
        },
      ],
    });
    const api = createGrid<Order>({
      batching: 'sync',
      rows: orders,
      columns: [
        { id: 'id', field: 'id', header: 'Order', width: 100 },
        { id: 'qty', field: 'qty', header: 'Qty', width: 90 },
        {
          id: 'unitPrice',
          field: 'unitPrice',
          header: 'Unit price',
          width: 120,
        },
        { id: 'discount', field: 'discount', header: 'Discount', width: 110 },
        ...vg.columnDefs().map((def) => ({
          ...def,
          header: def.id === 'total' ? 'Total' : 'Subtotal',
          width: 120,
        })),
      ],
      getRowId: (r) => r.id,
      defaultColDef: { sortable: true },
    });
    vg.attach(api);
    const demo = mountGridDemo(target, {
      grid: api,
      label: 'Orders',
      height: 220,
      selection: 'none',
    });
    let discount = true;
    let tax = 0;
    const recompute = () => {
      vg.setContext({ tax, discount });
      vg.refreshCells();
      demo.refresh();
    };
    demo.toggle('Include discount', true, (on) => {
      discount = on;
      recompute();
    });
    demo.input('Tax rate (%)', { type: 'number', value: '0' }, (value) => {
      tax = Number(value) || 0;
      recompute();
    });
    demo.button('Sort by Total', () =>
      api.setSort([{ columnId: 'total', direction: 'asc' }]),
    );
    demo.button('Edit qty of row 1', () => {
      const first = api.getState().rows[0];
      if (!first) return;
      api.setRows([
        { ...first, qty: first.qty + 1 },
        ...api.getState().rows.slice(1),
      ]);
      demo.refresh();
    });
  },
} satisfies Example;
