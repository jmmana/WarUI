import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A05-F11',
  title: 'Null, empty and ungrouped values',
  expected:
    'Items without a value land in one labelled group, positioned as configured. Predefined keys render even with no items.',
  controls: [
    choice('position', 'nullGroupPosition', 'last', [
      'sorted',
      'first',
      'last',
    ]),
    check('empty', 'Show empty groups', true),
    check('blank', 'Empty string counts as null', true),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name', subtitle: 'status' };
    element.groupBy = 'status';
    element.groupOptions = {
      nullGroupLabel: 'No status',
      nullGroupPosition: String(values.position ?? 'last') as
        'first' | 'last' | 'sorted',
      treatEmptyStringAsNull: values.blank !== false,
      groupKeys: ['open', 'pending', 'resolved', 'archived'],
      showEmptyGroups: values.empty !== false,
      emptyGroupMessage: 'No tickets',
    };
    element.data = Array.from({ length: 18 }, (_, id) => ({
      id,
      name: `Ticket ${id}`,
      status: ['open', 'pending', null, '', 'resolved'][id % 5],
    }));
  },
});
