import { dataviewExample } from '../../lib/data-view-example.js';
import { defineColumns, columnValue } from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A13-F08',
  title: 'Strict TypeScript Generics for Item Type',
  expected:
    'defineColumns binds the item type once, so field paths and accessors are checked at compile time. accessor and columnValue read nested values.',
  controls: [],
  attributes: () => [['layout', 'list']],
  setup(element, _values, log, button) {
    const items = Array.from({ length: 20 }, (_, id) => ({
      id,
      name: `Product ${id}`,
      qty: (id * 7) % 11,
    }));
    const host = document.createElement('div');
    element.after(host);
    interface Order {
      id: number;
      code: string;
      customer: { name: string };
    }
    const columns = defineColumns<Order>()([
      { id: 'name', field: 'customer.name' },
      { id: 'code', accessor: (order) => order.code.toUpperCase() },
    ]);
    const order: Order = { id: 1, code: 'ab', customer: { name: 'Ada' } };
    button('Read values', () =>
      log(
        columns
          .map((column) => String(columnValue(column as never, order)))
          .join(', '),
      ),
    );
  },
});
