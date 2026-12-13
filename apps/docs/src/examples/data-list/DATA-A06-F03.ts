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
  id: 'DATA-A06-F03',
  title: 'Load-more button',
  expected:
    'A button reveals the next batch of items and disappears when the list ends.',
  controls: [choice('size', 'Batch size', '10', ['5', '10', '25'])],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(60);
    list.pagingMode = 'loadMore';
    list.pageSize = Number(values.size);
    list.addEventListener('loadMoreRequested', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
  },
});
