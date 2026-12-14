import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A06-F16',
  title: 'Prefetching and overscan tuning',
  expected:
    'Upcoming pages are requested ahead of the user, capped by maxConcurrent, and aborted when the scroll direction reverses.',
  controls: [
    choice('pages', 'Prefetch pages', '2', ['1', '2', '4']),
    choice('strategy', 'Overscan', 'directional', ['fixed', 'directional']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.virtualization = {
      enabled: true,
      itemHeight: 40,
      overscan: 6,
      overscanStrategy: values.strategy as 'fixed' | 'directional',
    };
    element.paging = {
      pageSize: 25,
      prefetch: { pages: Number(values.pages), maxConcurrent: 2 },
      load: async ({ page, pageSize }) => ({
        total: 5000,
        items: Array.from({ length: pageSize }, (_, i) => ({
          id: (page - 1) * pageSize + i,
          name: `Item ${(page - 1) * pageSize + i + 1}`,
        })),
      }),
    };
    queueMicrotask(() => element.prefetch(1));
  },
});
