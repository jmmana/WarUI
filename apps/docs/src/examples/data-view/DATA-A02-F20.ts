import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';
import { products } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A02-F20',
  title: 'Device-adaptive presentation',
  expected:
    'The recommended profile gives phones a list, tablets a 3-column grid and desktops a compact 4-column grid; coarse pointers get 44px targets.',
  controls: [
    choice('hover', 'Hover actions', 'hover', ['always', 'hover', 'never']),
  ],
  attributes: (values) => [
    ['device-profiles', 'recommended'],
    ['pointer-adaptive', true],
    ['hover-actions', String(values.hover ?? 'hover')],
  ],
  setup(element, values) {
    element.keyField = 'id';
    element.deviceProfiles = 'recommended';
    element.pointerAdaptive = true;
    element.hoverActions = (values.hover ?? 'hover') as
      'always' | 'hover' | 'never';
    element.data = products(12);
  },
});
