import { dataviewExample } from '../../lib/data-view-example.js';
import { check } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A05-F05',
  title: 'Collapse and expand groups',
  expected:
    'Headers toggle on click and keep their counts when collapsed. Collapsing a parent hides its children but remembers their own state.',
  controls: [check('expanded', 'Expanded by default', true)],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name', subtitle: 'status' };
    element.groupBy = ['status', 'priority'];
    element.groupOptions = {
      groupsExpandedByDefault: values.expanded !== false,
    };
    element.data = Array.from({ length: 30 }, (_, id) => ({
      id,
      name: `Ticket ${id}`,
      status: ['open', 'pending', 'resolved'][id % 3],
      priority: ['low', 'high'][id % 2],
    }));
  },
});
