import { datalistExample } from '../../lib/data-list-example.js';

export default datalistExample({
  id: 'DATA-A01-F15',
  title: 'Windowed range loading with placeholders',
  expected:
    'Jumping far away shows placeholder rows immediately. Only the pages covering the new range are requested, earlier in-flight range requests are cancelled and evicted pages are refetched when revisited.',
  controls: [
    { name: 'buffer', label: 'Buffer size', type: 'number', default: 10 },
    { name: 'cache', label: 'Cache size (pages)', type: 'number', default: 3 },
    { name: 'latency', label: 'Latency (ms)', type: 'number', default: 400 },
  ],
  setup(list, values, log, button) {
    let requests = 0;
    list.itemKey = 'id';
    list.textField = 'text';
    list.virtualize = true;
    list.pageSize = 20;
    list.viewportCount = 20;
    list.rangeBuffer = Number(values.buffer);
    list.pageCacheSize = Number(values.cache);
    list.scrollDebounce = 100;
    list.placeholderTemplate = '...';
    list.dataProvider = (request) =>
      new Promise((resolve, reject) => {
        requests++;
        const timer = setTimeout(
          () =>
            resolve({
              total: 1000000,
              items: Array.from({ length: request.count }, (_, offset) => ({
                id: request.start + offset,
                text: `Audit event ${request.start + offset + 1}`,
              })),
            }),
          Number(values.latency),
        );
        request.signal.addEventListener('abort', () => {
          clearTimeout(timer);
          reject(new DOMException('Aborted', 'AbortError'));
        });
      });
    list.addEventListener('dataLoad', () => log(`${requests} page requests`));
    button('Jump to row 500,000', () => list.jumpTo(500000));
    button('Jump to start', () => list.jumpTo(0));
  },
});
