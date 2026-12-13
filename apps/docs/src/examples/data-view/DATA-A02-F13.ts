import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';
import { products } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A02-F13',
  title: 'Container-query responsive columns',
  expected:
    'The column count follows the view own width from minItemWidth, capped at maxColumns, and only notifies on change.',
  controls: [
    choice('min', 'Min item width', '200', ['120', '200', '320']),
    choice('mode', 'Responsive mode', 'container', ['container', 'viewport']),
  ],
  attributes: (values) => [
    ['layout', 'grid'],
    ['responsive-mode', String(values.mode ?? 'container')],
    ['min-item-width', String(values.min ?? '200')],
  ],
  setup(element, values) {
    element.keyField = 'id';
    element.responsiveMode = (values.mode ?? 'container') as
      'container' | 'viewport';
    element.minItemWidth = Number(values.min ?? 200);
    element.maxColumns = 6;
    element.data = products(18);
  },
});
