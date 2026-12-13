import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';
import { products } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A02-F19',
  title: 'RTL and writing-direction aware layouts',
  expected:
    'In rtl the first item sits at the inline-start (right) edge and the arrow keys follow the visual direction in every mode.',
  controls: [
    choice('dir', 'Direction', 'ltr', ['ltr', 'rtl']),
    choice('layout', 'Layout', 'grid', ['list', 'grid', 'strip', 'masonry']),
  ],
  attributes: (values) => [
    ['layout', String(values.layout ?? 'grid')],
    ['dir', String(values.dir ?? 'ltr')],
  ],
  setup(element, values) {
    element.keyField = 'id';
    element.dir = String(values.dir ?? 'ltr');
    element.layout = (values.layout ?? 'grid') as
      'list' | 'grid' | 'strip' | 'masonry';
    element.data = products(9);
  },
});
