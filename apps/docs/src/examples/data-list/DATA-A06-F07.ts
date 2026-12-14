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
  id: 'DATA-A06-F07',
  title: 'Loading, empty, error and retry states',
  expected:
    'Skeletons while loading, an empty message, and an error with retry and automatic backoff.',
  controls: [
    choice('state', 'Scenario', 'error', ['loading', 'empty', 'error']),
  ],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.skeletonCount = 5;
    list.retryPolicy = { maxAttempts: 2, baseDelay: 300 };
    list.dataProvider = async () => {
      await new Promise((resolve) => setTimeout(resolve, 600));
      if (values.state === 'error') throw new Error('Server unavailable');
      return {
        items: values.state === 'empty' ? [] : rows(10),
        total: values.state === 'empty' ? 0 : 10,
      };
    };
    list.addEventListener('retry', () => log('retry'));
  },
});
