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
  id: 'DATA-A06-F16',
  title: 'Follow output and new-items indicator',
  expected:
    'At the bottom the list follows new items; elsewhere an indicator counts the unseen ones.',
  controls: [choice('follow', 'Follow', 'auto', ['auto', 'smooth', 'off'])],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    let id = 100;
    list.items = rows(60);
    list.followOutput =
      values.follow === 'off' ? false : (values.follow as 'auto' | 'smooth');
    list.atBottomThreshold = 8;
    button('Add message', () => {
      list.items = [
        ...(list.items as { id: number; name: string; group: string }[]),
        { id: ++id, name: `Message ${id}`, group: 'Beta' },
      ];
    });
    list.addEventListener('atBottomChange', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
  },
});
