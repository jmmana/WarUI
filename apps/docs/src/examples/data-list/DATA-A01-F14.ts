import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';

export default datalistExample({
  id: 'DATA-A01-F14',
  title: 'Incremental loading',
  expected:
    'Scrolling near the end (or pressing Load more) appends the next page. At the end an End of list footer appears. A failed page shows an inline retry and keeps the loaded items.',
  controls: [
    choice('mode', 'Load mode', 'scroll', ['scroll', 'button']),
    { name: 'size', label: 'Page size', type: 'number', default: 20 },
    {
      name: 'threshold',
      label: 'Threshold (rows)',
      type: 'number',
      default: 5,
    },
    check('fail', 'Fail next page', false),
  ],
  setup(list, values, log) {
    list.itemKey = 'id';
    list.textField = 'title';
    list.loadMode = values.mode === 'button' ? 'button' : 'scroll';
    list.pageSize = Number(values.size);
    list.loadThreshold = Number(values.threshold);
    list.dataProvider = (request) => {
      if (request.start > 0 && values.fail)
        throw new Error('Simulated page failure');
      const items = Array.from(
        { length: Math.max(0, Math.min(request.count, 300 - request.start)) },
        (_, offset) => ({
          id: request.start + offset,
          title: `Article ${request.start + offset + 1}`,
        }),
      );
      return { items, total: 300, hasMore: request.start + items.length < 300 };
    };
    list.addEventListener('dataLoad', () =>
      log(`${list.items.length} of 300 articles loaded`),
    );
  },
});
