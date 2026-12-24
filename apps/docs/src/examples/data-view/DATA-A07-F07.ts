import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A07-F07',
  title: 'Select entire dataset beyond the current page',
  expected:
    'After choosing Select all, selection switches to exclude mode and the count follows deselections.',
  controls: [
    choice('selectAllScope', 'Select all scope', 'prompt', [
      'page',
      'dataset',
      'prompt',
    ]),
    choice('simulateLatency', 'Server latency', '0', ['0', '500']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.paging = { pageSize: 50 };
    element.selectionMode = 'checkbox';
    element.selectionOptions = {
      selectAllScope: values.selectAllScope as 'page' | 'dataset' | 'prompt',
      totalCount: 12480,
    };
    const load = (): void => {
      element.data = Array.from({ length: 100 }, (_, id) => ({
        id,
        name: `Account ${id + 1}`,
      }));
      queueMicrotask(() => element.toggleSelectAll());
    };
    setTimeout(load, Number(values.simulateLatency));
  },
});
