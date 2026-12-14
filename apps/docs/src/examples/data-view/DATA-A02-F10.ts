import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';
import { products } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A02-F10',
  title: 'Runtime layout switcher',
  expected:
    'The switcher offers only the listed modes; each change fires onLayoutChange once and is announced.',
  controls: [
    choice('position', 'Switcher position', 'toolbar-start', [
      'toolbar-start',
      'toolbar-end',
      'none',
    ]),
  ],
  attributes: (values) => [
    ['layout', 'grid'],
    ['layout-switcher', true],
    ['layout-switcher-position', String(values.position ?? 'toolbar-start')],
  ],
  setup(element, values) {
    element.keyField = 'id';
    element.layoutSwitcher = true;
    element.layoutModes = ['list', 'grid', 'strip', 'masonry', 'compact'];
    element.layoutSwitcherPosition = (values.position ?? 'toolbar-start') as
      'toolbar-start' | 'toolbar-end' | 'none';
    element.data = products(12);
  },
});
