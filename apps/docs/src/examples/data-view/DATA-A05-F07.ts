import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A05-F07',
  title: 'Sticky group headers',
  expected:
    'The header of the group in view stays pinned while scrolling. With two levels, the child header stacks below its parent.',
  controls: [choice('levels', 'Pinned levels', 'all', ['all', 'top only'])],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name', subtitle: 'status' };
    element.groupBy = ['status', 'priority'];
    element.stickyGroupHeaders =
      values.levels === 'top only' ? { levels: [0] } : true;
    element.data = Array.from({ length: 60 }, (_, id) => ({
      id,
      name: `Ticket ${id}`,
      status: ['open', 'pending', 'resolved'][id % 3],
      priority: ['low', 'high'][id % 2],
    }));
  },
});
