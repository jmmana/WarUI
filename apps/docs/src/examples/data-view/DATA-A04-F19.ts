import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A04-F19',
  title: 'Server-side delegation of sort, search and filter',
  expected:
    'Every query change calls dataSource.query once. Features the server does not support are disabled, and errors surface through onQueryError.',
  controls: [
    choice('latency', 'Mock latency (ms)', '400', ['0', '400', '1500']),
    check('error', 'Mock server error', false),
    check('sort', 'Server supports sorting', true),
  ],
  attributes: () => [
    ['layout', 'list'],
    ['mode', 'server'],
    ['searchable', ''],
  ],
  setup(element, values) {
    element.mode = 'server';
    element.searchable = true;
    element.fieldMap = { title: 'name', subtitle: 'status' };
    element.keyField = 'id';
    element.sortOptions = [{ field: 'name', label: 'Name' }];
    element.facets = [{ field: 'status', label: 'Status', type: 'checkbox' }];
    element.serverCapabilities = { sort: values.sort !== false };
    const latency = Number(values.latency ?? 400);
    element.dataSource = {
      query: (query, { signal }) =>
        new Promise((resolve, reject) => {
          const timer = setTimeout(() => {
            if (values.error === true) {
              reject(new Error('Mock server error'));
              return;
            }
            const search = String(query.search ?? '').toLowerCase();
            const rows = Array.from({ length: 500 }, (_, id) => ({
              id,
              name: `Record ${id}`,
              status: ['open', 'closed'][id % 2],
            })).filter((r) => r.name.toLowerCase().includes(search));
            resolve({ items: rows.slice(0, 25), total: rows.length });
          }, latency);
          signal.addEventListener('abort', () => {
            clearTimeout(timer);
            reject(new DOMException('Aborted', 'AbortError'));
          });
        }),
    };
  },
});
