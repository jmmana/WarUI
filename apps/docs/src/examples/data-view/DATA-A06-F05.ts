import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A06-F05',
  title: 'Load-more button',
  expected:
    'Clicking the button appends the next batch and disables itself while loading. When everything is loaded an end message replaces it.',
  controls: [choice('batch', 'Batch size', '24', ['12', '24', '48'])],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.paging = {
      mode: 'loadMore',
      batchSize: Number(values.batch),
      load: async ({ offset = 0, pageSize }) => ({
        total: 336,
        items: Array.from(
          { length: Math.max(0, Math.min(pageSize, 336 - offset)) },
          (_, i) => ({ id: offset + i, name: `Product ${offset + i + 1}` }),
        ),
      }),
    };
  },
});
