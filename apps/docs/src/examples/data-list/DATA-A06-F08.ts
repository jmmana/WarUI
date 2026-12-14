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
  id: 'DATA-A06-F08',
  title: 'Request race handling, cancellation and page cache',
  expected: 'Superseded requests are aborted and cached pages are reused.',
  controls: [choice('policy', 'Stale policy', 'ignore', ['ignore', 'accept'])],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.dataProvider = server(300, 400);
    list.pageSize = 20;
    list.loadMode = 'button';
    list.staleResponsePolicy = values.policy as 'ignore' | 'accept';
    list.cache = { maxEntries: 10, ttl: 30_000 };
    button('Reload', () => list.reload());
    button('Invalidate cache', () => list.invalidateCache());
  },
});
