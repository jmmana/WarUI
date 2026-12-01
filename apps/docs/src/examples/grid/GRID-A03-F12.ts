import { createGrid, createValueGetters } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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
    const doc = target.ownerDocument;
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
    const ids = ['id', 'qty', 'unitPrice', 'discount', 'subtotal', 'total'];
    const labels = [
      'Order',
      'Qty',
      'Unit price',
      'Discount',
      'Subtotal',
      'Total',
    ];
    const api = createGrid<Order>({
      batching: 'sync',
      rows: orders,
      columns: [
        { id: 'id', field: 'id' },
        { id: 'qty', field: 'qty' },
        { id: 'unitPrice', field: 'unitPrice' },
        { id: 'discount', field: 'discount' },
        ...vg.columnDefs(),
      ],
      getRowId: (r) => r.id,
    });
    vg.attach(api);

    const discount = doc.createElement('input');
    discount.type = 'checkbox';
    discount.checked = true;
    const discountLabel = doc.createElement('label');
    discountLabel.append(discount, ' Include discount');
    const tax = doc.createElement('input');
    tax.type = 'number';
    tax.value = '0';
    const taxLabel = doc.createElement('label');
    taxLabel.append('Tax rate (%) ', tax);
    const sort = doc.createElement('button');
    sort.type = 'button';
    sort.textContent = 'Sort by Total';
    const edit = doc.createElement('button');
    edit.type = 'button';
    edit.textContent = 'Edit qty of row 1';
    const table = doc.createElement('div');
    table.setAttribute('role', 'grid');
    table.setAttribute('aria-label', 'Orders');

    function render(): void {
      const head = doc.createElement('div');
      head.setAttribute('role', 'row');
      labels.forEach((label) => {
        const th = doc.createElement('span');
        th.setAttribute('role', 'columnheader');
        th.style.cssText = 'display:inline-block;width:7em';
        th.textContent = label;
        head.append(th, ' ');
      });
      const lines = api.getVisibleRows().map((row) => {
        const line = doc.createElement('div');
        line.setAttribute('role', 'row');
        for (const id of ids) {
          const state = vg.getCellState(row, id);
          const cell = doc.createElement('span');
          cell.setAttribute('role', 'gridcell');
          cell.style.cssText = 'display:inline-block;width:7em';
          cell.textContent =
            id in row
              ? String((row as unknown as Record<string, unknown>)[id])
              : state.text;
          if (state.invalid) {
            cell.setAttribute('aria-invalid', 'true');
            cell.setAttribute('aria-description', state.description);
          }
          line.append(cell, ' ');
        }
        return line;
      });
      table.replaceChildren(head, ...lines);
    }
    const recompute = () => {
      vg.setContext({
        tax: Number(tax.value) || 0,
        discount: discount.checked,
      });
      vg.refreshCells();
      render();
    };
    discount.addEventListener('change', recompute);
    tax.addEventListener('change', recompute);
    sort.addEventListener('click', () => {
      api.setSort([{ columnId: 'total', direction: 'asc' }]);
      render();
    });
    edit.addEventListener('click', () => {
      const first = api.getState().rows[0];
      if (!first) return;
      api.setRows([
        { ...first, qty: first.qty + 1 },
        ...api.getState().rows.slice(1),
      ]);
      render();
    });
    target.append(discountLabel, taxLabel, sort, edit, table);
    render();
  },
} satisfies Example;
