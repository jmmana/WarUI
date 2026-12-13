import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A06-F02',
  title: 'Page-size selector',
  expected:
    'Changing the size keeps the first visible item in view with keepFirstItem and returns to page 1 with resetToFirst. The All option disables paging.',
  controls: [
    choice('strategy', 'Strategy', 'keepFirstItem', [
      'keepFirstItem',
      'resetToFirst',
    ]),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.paging = {
      pageSize: 25,
      pageSizeOptions: [10, 25, 50, 100, 'all'],
      pageSizeChangeStrategy: values.strategy as
        'keepFirstItem' | 'resetToFirst',
    };
    element.data = Array.from({ length: 1250 }, (_, id) => ({
      id,
      name: `Ticket ${id + 1}`,
    }));
    queueMicrotask(() => element.goToPagerPage(4));
  },
});
