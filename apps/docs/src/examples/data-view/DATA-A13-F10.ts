import { dataviewExample } from '../../lib/data-view-example.js';
import { createDataView, sortPlugin } from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A13-F10',
  title: 'Tree-Shakable Plugin Architecture',
  expected:
    'Only installed plugins act. A call whose plugin is missing logs a dev warning and does nothing. dependsOn orders plugins.',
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
      plugins: [sortPlugin],
    });
    view.mount(host);
    button('Sort (installed)', () =>
      view.setSort([{ field: 'qty', direction: 'desc' }]),
    );
    button('Select (missing plugin)', () => {
      view.toggleSelect(1);
      log('warned: selection plugin missing');
    });
  },
});
