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
  id: 'DATA-A06-F02',
  title: 'Page size selector, range summary and jump to page',
  expected:
    'Changing the page size keeps the first visible item on screen; the summary shows the range.',
  controls: [
    check('selector', 'Size selector', true),
    check('summary', 'Range summary', true),
    check('jump', 'Jump to page', true),
  ],
  setup(list, values, log, button) {
    void values;
    void log;
    void button;
    list.itemKey = 'id';
    list.textField = 'name';
    list.descriptionField = 'group';
    list.items = rows(240);
    list.pagingMode = 'pages';
    list.pageSize = 20;
    list.pageSizeOptions = [10, 20, 50];
    list.showPageSizeSelector = !!values.selector;
    list.showRangeSummary = !!values.summary;
    list.showPageJump = !!values.jump;
    list.addEventListener('pageSizeChange', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
  },
});
