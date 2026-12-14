import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A05-F01',
  title: 'Group by a single field',
  expected:
    'Changing the group field regroups instantly. None renders the flat list, and each header shows the resolved label with its count.',
  controls: [
    choice('field', 'Group field', 'status', [
      'none',
      'status',
      'priority',
      'owner.team',
    ]),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name', subtitle: 'status' };
    const field = String(values.field ?? 'status');
    element.groupBy = field === 'none' ? undefined : field;
    element.data = Array.from({ length: 40 }, (_, id) => ({
      id,
      name: `Ticket ${id}`,
      status: ['open', 'pending', 'resolved'][id % 3],
      priority: ['low', 'high'][id % 2],
      owner: { team: ['north', 'south'][id % 2] },
    }));
  },
});
