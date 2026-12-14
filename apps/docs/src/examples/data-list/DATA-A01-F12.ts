import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';

export default datalistExample({
  id: 'DATA-A01-F12',
  title: 'Server-side data provider',
  expected:
    'A local simulated backend slices 10,000 records. Requests show pagination, sorting and filtering; total count is optional. Previous and next load only the requested page.',
  controls: [
    choice('sort', 'Sort field', 'name', ['name', 'id']),
    choice('direction', 'Sort direction', 'asc', ['asc', 'desc']),
    { name: 'filter', label: 'Filter text', type: 'text', default: '' },
    choice('size', 'Page size', '25', ['10', '25', '100']),
    check('total', 'Return total count', true),
  ],
  setup(list, values, log, button) {
    const rows = Array.from({ length: 10000 }, (_, id) => ({
      id,
      name: `Record ${String(id + 1).padStart(5, '0')}`,
    }));
    list.itemKey = 'id';
    list.textField = 'name';
    list.count = Number(values.size);
    list.filter = String(values.filter);
    list.sort = {
      field: String(values.sort),
      direction: String(values.direction),
    };
    let requestText = '';
    list.addEventListener('dataRequest', (event) => {
      const detail = (event as CustomEvent).detail;
      requestText = JSON.stringify(detail, (key, value: unknown) =>
        key === 'signal' ? '[AbortSignal]' : value,
      );
      log(`Request: ${requestText}`);
    });
    list.addEventListener('dataLoad', () =>
      log(
        `Request: ${requestText} | Response: ${list.items.length} items, total ${list.total ?? 'unknown'}`,
      ),
    );
    list.dataProvider = (request) => {
      const filtered = rows.filter((row) =>
        row.name
          .toLowerCase()
          .includes(String(request.filter ?? '').toLowerCase()),
      );
      filtered.sort((a, b) =>
        values.sort === 'id' ? a.id - b.id : a.name.localeCompare(b.name),
      );
      if (values.direction === 'desc') filtered.reverse();
      return {
        items: filtered.slice(request.start, request.start + request.count),
        ...(values.total ? { total: filtered.length } : {}),
        hasMore: request.start + request.count < filtered.length,
      };
    };
    button('Previous page', () => {
      list.start = Math.max(0, list.start - list.count);
    });
    button('Next page', () => {
      list.start += list.count;
    });
  },
});
