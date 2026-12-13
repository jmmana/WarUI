import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A04-F06',
  title: 'Search debounce and minimum query length',
  expected:
    'The query applies once typing pauses for the debounce time. Queries shorter than the minimum show a hint and do not filter. Enter applies at once.',
  controls: [
    choice('debounce', 'searchDebounceMs', '300', ['0', '150', '300', '800']),
    choice('min', 'searchMinLength', '2', ['0', '1', '2', '3', '5']),
    check('enter', 'searchOnEnter', false),
  ],
  attributes: (values) => [
    ['layout', 'list'],
    ['searchable', ''],
    ['search-debounce-ms', String(values.debounce ?? 300)],
    ['search-min-length', String(values.min ?? 2)],
    ...(values.enter === true
      ? ([['search-on-enter', '']] as [string, string][])
      : []),
  ],
  setup(element, values) {
    element.searchable = true;
    element.searchDebounceMs = Number(values.debounce ?? 300);
    element.searchMinLength = Number(values.min ?? 2);
    element.searchOnEnter = values.enter === true;
    element.fieldMap = { title: 'name', subtitle: 'status' };
    element.data = Array.from({ length: 10000 }, (_, id) => ({
      id,
      name: `Order ${id}`,
      status: ['open', 'shipped', 'closed'][id % 3],
    }));
  },
});
