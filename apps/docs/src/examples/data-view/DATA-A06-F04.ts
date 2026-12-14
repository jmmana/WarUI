import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A06-F04',
  title: 'Server-side paging with remote data',
  expected:
    'Each page change calls load with an AbortSignal and outdated requests are aborted. Cached pages render without a request.',
  controls: [choice('cache', 'Cached pages', '5', ['1', '5', '10'])],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.paging = {
      pageSize: 25,
      cachePages: Number(values.cache),
      load: ({ page, pageSize }, signal) =>
        new Promise((resolve, reject) => {
          const timer = setTimeout(
            () =>
              resolve({
                total: 50000,
                items: Array.from({ length: pageSize }, (_, i) => ({
                  id: (page - 1) * pageSize + i,
                  name: `Customer ${(page - 1) * pageSize + i + 1}`,
                })),
              }),
            400,
          );
          signal.addEventListener('abort', () => {
            clearTimeout(timer);
            reject(new DOMException('aborted', 'AbortError'));
          });
        }),
    };
  },
});
