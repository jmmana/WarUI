import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A05-F12',
  title: 'Interactive group-by panel',
  expected:
    'Add fields from the menu, reorder chips with the arrow buttons or Alt plus arrow keys, and remove them. Removing the last chip shows the flat list.',
  controls: [choice('position', 'Panel position', 'top', ['top', 'bottom'])],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name', subtitle: 'status' };
    element.groupBy = ['status'];
    element.groupOptions = {
      groupPanel: {
        position: String(values.position ?? 'top') as 'top' | 'bottom',
      },
      groupableFields: [
        { field: 'status', label: 'Status' },
        { field: 'priority', label: 'Priority' },
        { field: 'owner.team', label: 'Team' },
      ],
    };
    element.data = Array.from({ length: 30 }, (_, id) => ({
      id,
      name: `Ticket ${id}`,
      status: ['open', 'pending', 'resolved'][id % 3],
      priority: ['low', 'high'][id % 2],
      owner: { team: ['north', 'south'][id % 2] },
    }));
  },
});
