import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A09-F07',
  title: 'PageUp and PageDown viewport-sized jumps',
  expected:
    'In viewport mode PageDown moves by the number of visible rows in the same column. In page mode with a pager it switches pages and focuses the same index.',
  controls: [
    choice('behavior', 'pageKeyBehavior', 'viewport', ['viewport', 'page']),
  ],
  attributes: () => [['layout', 'grid']],
  setup(element, values, log) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.a11y = {
      label: 'Catalogue',
      pageKeyBehavior: values.behavior as 'viewport',
    };
    element.addEventListener('war-active-item-change', (event) =>
      log(`active ${String((event as CustomEvent).detail.key)}`),
    );
    element.data = Array.from({ length: 300 }, (_, id) => ({
      id,
      name: `Item ${id + 1}`,
    }));
  },
});
