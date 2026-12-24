import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A07-F06',
  title: 'Select-all with indeterminate state (page scope)',
  expected:
    'The header checkbox shows none, mixed or all for the current page and never touches other pages.',
  controls: [
    choice('showSelectAll', 'Select all', 'on', ['on', 'off']),
    choice('click', 'Indeterminate click', 'select', ['select', 'clear']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.paging = { pageSize: 20 };
    element.selectionMode = 'checkbox';
    element.selectionOptions = {
      indeterminateClickBehavior: values.click as 'select' | 'clear',
      showSelectAll: values.showSelectAll === 'on',
      selectAllScope: 'page',
    };
    element.data = Array.from({ length: 200 }, (_, id) => ({
      id,
      name: `Order ${id + 1}`,
    }));
    queueMicrotask(() => element.selectKeys([0, 1, 2]));
  },
});
