import { dataviewExample } from '../../lib/data-view-example.js';
import { check } from '../../lib/element-example.js';
import { products } from '../../lib/data-view-demo.js';
import { WarDataView } from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A02-F21',
  title: 'Custom layout registration',
  expected:
    'A registered timeline layout appears in the switcher; unregistering it while active falls back to list with source api.',
  controls: [check('registered', 'Register timeline', true)],
  attributes: () => [['layout-switcher', true]],
  setup(element, values) {
    const register = values.registered !== false;
    try {
      WarDataView.unregisterLayout('timeline');
      if (register)
        WarDataView.registerLayout({
          name: 'timeline',
          label: 'Timeline',
          place: (sizes) =>
            sizes.map((size, index) => ({
              x: 0,
              y: index * (size.height + 8),
            })),
        });
    } catch {
      /* already registered by a previous render */
    }
    element.keyField = 'id';
    element.layoutSwitcher = true;
    element.layoutModes = register
      ? ['list', 'grid', 'timeline']
      : ['list', 'grid'];
    element.data = products(8);
  },
});
