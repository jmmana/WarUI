import { dataviewExample } from '../../lib/data-view-example.js';
import { createDataView } from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A13-F13',
  title: 'Memoized Rendering',
  expected:
    'Unchanged rows keep their identity and are skipped. getRenderStats reports renders, rows rendered and rows skipped.',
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
    const view = createDataView({
      items,
      columns: [{ field: 'name' }, { field: 'qty' }],
      getItemId: (item) => item.id,
      memo: true,
    });
    view.mount(host);
    button('Change one row', () => {
      view.update(
        items.map((item) => (item.id === 3 ? { ...item, qty: 99 } : item)),
      );
      log(JSON.stringify(view.getRenderStats()));
    });
  },
});
