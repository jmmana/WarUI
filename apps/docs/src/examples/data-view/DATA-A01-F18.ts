import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';
import { products, wait } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A01-F18',
  title: 'Server-side paging',
  expected:
    'Each page change sends pageIndex and pageSize and renders the returned items; fast clicks cancel intermediate requests.',
  controls: [
    choice('size', 'Page size', '25', ['25', '50', '100']),
    check('unknown', 'Unknown total'),
    choice('latency', 'Latency (ms)', '300', ['0', '300', '1500']),
  ],
  setup(element, values, log, button) {
    element.remoteOperations = { paging: true };
    element.keyField = 'id';
    element.pageSize = Number(values.size);
    element.onPageChange = (change) =>
      log(`Page ${change.pageIndex + 1} (size ${change.pageSize})`);
    element.dataProvider = {
      async load({ signal, query }) {
        await wait(Number(values.latency), signal);
        const size = Number(query.pageSize);
        const start = Number(query.pageIndex) * size;
        const items = products(2_000_000 > start + size ? size : 0).map(
          (row) => ({ ...row, id: start + row.id }),
        );
        return values.unknown === true
          ? { items }
          : { items, total: 2_000_000 };
      },
    };
    button('First', () => element.goToPage(0));
    button('Previous', () => element.previousPage());
    button('Next', () => element.nextPage());
    button('Last', () => element.lastPage());
    button('Go to page 10', () => element.goToPage(9));
  },
});
