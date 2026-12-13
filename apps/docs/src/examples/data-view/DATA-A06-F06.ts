import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A06-F06',
  title: 'Cursor-based infinite scroll with thresholds',
  expected:
    'Scrolling within the threshold requests the next batch with the latest cursor. Loading stops when the server returns a null cursor.',
  controls: [
    choice('unit', 'Threshold unit', 'items', ['px', 'items', 'viewport']),
    choice('limit', 'Limit', '30', ['10', '30', '60']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.paging = {
      mode: 'infinite',
      threshold: 5,
      thresholdUnit: values.unit as 'px' | 'items' | 'viewport',
      limit: Number(values.limit),
      loadCursor: async ({ cursor, limit }) => {
        const start = cursor ? Number(cursor) : 0;
        const end = Math.min(start + limit, 5000);
        return {
          items: Array.from({ length: end - start }, (_, i) => ({
            id: start + i,
            name: `Event ${start + i + 1}`,
          })),
          nextCursor: end >= 5000 ? null : String(end),
        };
      },
    };
  },
});
