import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';
import { products } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A02-F06',
  title: 'Masonry layout',
  expected:
    'Items pack into the shortest column (balanced) or fill round-robin (sequential) while DOM order follows data order.',
  controls: [
    choice('columns', 'Columns', '3', ['1', '2', '3', '4']),
    choice('order', 'Order', 'balanced', ['balanced', 'sequential']),
  ],
  attributes: (values) => [
    ['layout', 'masonry'],
    ['grid-columns', String(values.columns ?? '3')],
    ['masonry-order', String(values.order ?? 'balanced')],
  ],
  setup(element, values) {
    element.keyField = 'id';
    element.gridColumns = Number(values.columns ?? 3);
    element.masonryOrder = (values.order ?? 'balanced') as
      'balanced' | 'sequential';
    element.data = products(24);
  },
});
