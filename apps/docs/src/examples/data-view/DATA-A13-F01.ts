import { dataviewExample } from '../../lib/data-view-example.js';
import { createDataView } from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A13-F01',
  title: 'Framework-Agnostic Core Quick Start',
  expected:
    'createDataView returns mount, update and destroy. ready fires once per mount, update keeps the element, destroy removes everything the core added.',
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
    });
    view.on('ready', () => log('ready'));
    view.on('destroy', () => log('destroy'));
    view.mount(host);
    button('Update', () => view.update([...items].reverse()));
    button('Destroy', () => view.destroy());
  },
});
