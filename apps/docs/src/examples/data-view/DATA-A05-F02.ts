import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A05-F02',
  title: 'Multi-level grouping by several fields',
  expected:
    'Each added field adds a nested, indented level. Reordering the fields restructures the hierarchy without refetching data.',
  controls: [
    choice('order', 'Group order', 'status,priority', [
      'status,priority',
      'priority,status',
      'status,priority,owner.team',
    ]),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name', subtitle: 'status' };
    element.groupBy = String(values.order ?? 'status,priority').split(',');
    element.data = Array.from({ length: 40 }, (_, id) => ({
      id,
      name: `Ticket ${id}`,
      status: ['open', 'pending', 'resolved'][id % 3],
      priority: ['low', 'high'][id % 2],
      owner: { team: ['north', 'south'][id % 2] },
    }));
  },
});
