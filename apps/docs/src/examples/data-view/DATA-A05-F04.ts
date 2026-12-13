import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A05-F04',
  title: 'Group ordering and in-group sorting',
  expected:
    'Groups reorder by key or count without moving items across groups. Source keeps first-occurrence order.',
  controls: [
    choice('sort', 'groupSort', 'asc', ['source', 'asc', 'desc']),
    choice('by', 'groupSortBy', 'key', ['key', 'count']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name', subtitle: 'status' };
    element.groupBy = 'status';
    element.groupOptions = {
      groupSort: String(values.sort ?? 'asc') as 'asc' | 'desc' | 'source',
      groupSortBy: String(values.by ?? 'key'),
    };
    element.data = Array.from({ length: 30 }, (_, id) => ({
      id,
      name: `Ticket ${id}`,
      status: ['open', 'open', 'pending', 'resolved'][id % 4],
    }));
  },
});
