import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';
import { products } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A02-F01',
  title: 'Basic list layout',
  expected:
    'Items render one per row in order; clicking a row reports it; zero items show the empty state.',
  controls: [choice('count', 'Items', '8', ['0', '8', '40'])],
  attributes: () => [['layout', 'list']],
  setup(element, values, log) {
    element.keyField = 'id';
    element.data = products(Number(values.count));
    element.onItemClick = (item) => log(`Clicked ${String(item.name)}`);
  },
});
