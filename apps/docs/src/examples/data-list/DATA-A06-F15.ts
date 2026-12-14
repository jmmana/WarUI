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
  id: 'DATA-A06-F15',
  title: 'Bidirectional scroll for chat-style lists',
  expected:
    'Older messages prepend without moving the viewport; new ones append at the bottom.',
  controls: [check('bottom', 'Start at bottom', true)],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    let next = 100;
    list.items = rows(40);
    list.followOutput = 'auto';
    if (values.bottom)
      void list.updateComplete.then(() => list.scrollToBottom());
    button('Prepend older', () => {
      list.items = [
        { id: next - 90, name: `Older ${next}`, group: 'Alpha' },
        ...(list.items as { id: number; name: string; group: string }[]),
      ];
      next++;
    });
    button('Append newer', () => {
      list.items = [
        ...(list.items as { id: number; name: string; group: string }[]),
        { id: next + 1000, name: `Newer ${next}`, group: 'Beta' },
      ];
      next++;
    });
  },
});
