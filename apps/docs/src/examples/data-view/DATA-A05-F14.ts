import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A05-F14',
  title: 'Sectioned grid layout',
  expected:
    'Each section is its own grid under a full-width header, so no row mixes items from two groups. Per-section options change the column count.',
  controls: [choice('columns', 'Columns', '3', ['2', '3', '4'])],
  attributes: () => [['layout', 'grid']],
  setup(element, values) {
    element.fieldMap = { title: 'name', subtitle: 'status' };
    element.layout = 'grid';
    element.gridColumns = Number(values.columns ?? 3);
    element.groupBy = 'status';
    element.groupOptions = {
      sectionGap: 16,
      itemGap: 12,
      sectionOptions: (group) =>
        group.key === 'resolved' ? { columns: 2 } : {},
    };
    element.data = Array.from({ length: 21 }, (_, id) => ({
      id,
      name: `Ticket ${id}`,
      status: ['open', 'pending', 'resolved'][id % 3],
    }));
  },
});
