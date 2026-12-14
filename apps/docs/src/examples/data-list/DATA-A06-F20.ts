import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';

const rows = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `Item ${i + 1}`,
    group: ['Alpha', 'Beta', 'Gamma'][i % 3]!,
  }));
const server =
  (total: number, delay = 150) =>
  async (request: {
    start: number;
    count: number;
    signal: AbortSignal;
    cursor: unknown;
  }) => {
    await new Promise((resolve) => setTimeout(resolve, delay));
    if (request.signal.aborted) throw new Error('aborted');
    const start =
      request.cursor === undefined ? request.start : Number(request.cursor);
    const end = Math.min(total, start + request.count);
    return {
      items: rows(total).slice(start, end),
      total,
      nextCursor: end < total ? end : undefined,
      hasMore: end < total,
    };
  };
void server;
void rows;

export default datalistExample({
  id: 'DATA-A06-F20',
  title: 'URL-synced paging state and deep links',
  expected:
    'The page and page size serialize to a query string and restore from it.',
  controls: [choice('page', 'Deep link page', '3', ['1', '3', '5'])],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(120);
    list.pagingMode = 'pages';
    list.pageSize = 10;
    list.pageSizeOptions = [10, 25];
    list.showPageSizeSelector = true;
    list.pagingUrlSync = { historyMode: 'replace' };
    button('Apply deep link', () =>
      list.applyPagingState(`page=${String(values.page)}&pageSize=10`),
    );
    button('Show query', () => log(list.serializePagingState()));
  },
});
