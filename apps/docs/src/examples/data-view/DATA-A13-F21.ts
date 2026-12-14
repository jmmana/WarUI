import { dataviewExample } from '../../lib/data-view-example.js';
import { createDataView, definePlugin } from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A13-F21',
  title: 'Custom Plugin Authoring API',
  expected:
    'definePlugin declares name, dependsOn, actions, transformRows, decorateColumns and lifecycle hooks. A wrong pluginApiVersion is rejected.',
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
    const evens = definePlugin<(typeof items)[number]>({
      name: 'evens',
      transformRows: (rows) => rows.filter((row) => row.id % 2 === 0),
      onInit: () => log('init'),
      onDestroy: () => log('destroy'),
    });
    const view = createDataView({
      items,
      columns: [{ field: 'name' }],
      getItemId: (item) => item.id,
      plugins: [evens],
    });
    view.mount(host);
    button('Destroy', () => view.destroy());
  },
});
