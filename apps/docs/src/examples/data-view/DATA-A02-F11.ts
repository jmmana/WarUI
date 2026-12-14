import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';
import { products } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A02-F11',
  title: 'Animated layout transitions',
  expected:
    'Switching layouts glides items from their old positions using only transform; reduced motion swaps instantly.',
  controls: [
    choice('transition', 'Transition', 'move', ['none', 'fade', 'move']),
  ],
  attributes: (values) => [
    ['layout', 'grid'],
    ['layout-switcher', true],
    ['transition', String(values.transition ?? 'move')],
  ],
  setup(element, values) {
    element.keyField = 'id';
    element.layoutSwitcher = true;
    element.layoutModes = ['list', 'grid'];
    element.transition = (values.transition ?? 'move') as
      'none' | 'fade' | 'move';
    element.data = products(12);
  },
});
