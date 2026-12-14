import { dataviewExample } from '../../lib/data-view-example.js';
import { OffMainThread } from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A13-F18',
  title: 'Off-Main-Thread Filtering with Debounce and Cancellation',
  expected:
    'Filters wait for the debounce, a newer filter cancels the older, work stays sliced or in a worker and getFilteredCount reports the match count.',
  controls: [],
  attributes: () => [['layout', 'list']],
  setup(element, _values, log, button) {
    const items = Array.from({ length: 20 }, (_, id) => ({
      id,
      name: `Product ${id}`,
      qty: (id * 7) % 11,
    }));
    const host = document.createElement('div');
    element.after(host);
    const off = new OffMainThread({
      threshold: 100,
      onEvent: (event) => log(event),
    });
    const big = Array.from({ length: 20000 }, (_, id) => ({
      id,
      name: 'n' + String(id),
      qty: id % 100,
    }));
    button(
      'Filter qty > 90',
      () =>
        void off
          .filter(big, { field: 'qty', op: 'gt', value: 90 }, 200)
          .then(() => log(String(off.getFilteredCount()))),
    );
  },
});
