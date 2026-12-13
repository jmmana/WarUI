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
  id: 'DATA-A06-F12',
  title: 'Scroll to item',
  expected: 'Jump to an item by key with a chosen alignment.',
  controls: [
    choice('align', 'Alignment', 'center', ['start', 'center', 'end', 'auto']),
    choice('target', 'Item', '500', ['10', '500', '1900']),
  ],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(2000);
    button('Scroll to item', () =>
      log(
        String(
          list.scrollToItem(Number(values.target), {
            align: values.align as 'start' | 'center' | 'end' | 'auto',
            highlight: true,
          }),
        ),
      ),
    );
    button('Top', () => list.scrollToTop());
    button('Bottom', () => list.scrollToBottom());
    list.addEventListener('scrollTargetReached', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
  },
});
