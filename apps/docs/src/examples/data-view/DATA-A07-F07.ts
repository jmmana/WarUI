import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A07-F07',
  title: 'Select entire dataset beyond the current page',
  expected:
    'After choosing Select all, selection switches to exclude mode and the count follows deselections.',
  controls: [
    choice('click', 'Indeterminate click', 'select', ['select', 'clear']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.paging = { pageSize: 10 };
    element.selectionMode = 'multiple';
    element.selectionOptions = {
      indeterminateClickBehavior: values.click as 'select' | 'clear',
      totalCount: 12480,
    };
    element.data = Array.from({ length: 100 }, (_, id) => ({
      id,
      name: `Order ${id + 1}`,
    }));
    queueMicrotask(() => element.toggleSelectAll());
  },
});
