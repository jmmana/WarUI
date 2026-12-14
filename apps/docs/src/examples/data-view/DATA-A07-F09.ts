import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A07-F09',
  title: 'Selection preserved across paging, sorting and filtering',
  expected:
    'Selected keys survive paging, sorting and filters. The summary reads "7 selected (3 hidden by filter)"; with preservation off, hidden keys are pruned with reason filter.',
  controls: [
    choice('preserveSelectionOnFilter', 'Preserve on filter', 'on', [
      'on',
      'off',
    ]),
    choice('showHiddenSelectionNotice', 'Hidden notice', 'on', ['on', 'off']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.selectionMode = 'multiple';
    element.selectionOptions = {
      defaultSelectedKeys: [0, 1, 2, 3, 4],
      preserveSelectionOnFilter: values.preserveSelectionOnFilter === 'on',
      showHiddenSelectionNotice: values.showHiddenSelectionNotice === 'on',
    };
    element.data = Array.from({ length: 200 }, (_, id) => ({
      id,
      name: `Item ${id + 1}`,
      status: id % 3 === 0 ? 'Pending' : 'Done',
    }));
    element.filter = (item) =>
      (item as { status: string }).status === 'Pending';
  },
});
