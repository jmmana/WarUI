import { dataviewExample } from '../../lib/data-view-example.js';
import { check } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A05-F20',
  title: 'Group-level selection with tri-state headers',
  expected:
    'A header checkbox selects every item below it. It shows a mixed state when only some are selected, and the selection survives collapsing.',
  controls: [check('respect', 'Selection respects the filter', false)],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name', subtitle: 'status' };
    element.keyField = 'id';
    element.selectionMode = 'multi';
    element.groupBy = ['status', 'priority'];
    element.groupOptions = {
      groupSelectable: true,
      selectionRespectsFilter: values.respect === true,
    };
    element.data = Array.from({ length: 24 }, (_, id) => ({
      id,
      name: `Ticket ${id}`,
      status: ['open', 'pending'][id % 2],
      priority: ['low', 'high'][id % 3 === 0 ? 0 : 1],
    }));
  },
});
