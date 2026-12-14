import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A05-F08',
  title: 'Group item counts in headers',
  expected:
    'Headers show the item count, including on collapsed groups. Children counts subgroups, and None hides the count.',
  controls: [
    choice('count', 'groupCount', 'leaves', ['leaves', 'children', 'none']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name', subtitle: 'status' };
    element.groupBy = ['status', 'priority'];
    element.groupOptions = {
      groupCount:
        values.count === 'none'
          ? false
          : (String(values.count ?? 'leaves') as 'leaves' | 'children'),
    };
    element.data = Array.from({ length: 30 }, (_, id) => ({
      id,
      name: `Ticket ${id}`,
      status: ['open', 'pending', 'resolved'][id % 3],
      priority: ['low', 'high'][id % 2],
    }));
  },
});
