import { dataviewExample } from '../../lib/data-view-example.js';
import { OffMainThread } from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A13-F17',
  title: 'Off-Main-Thread Sorting via Workers',
  expected:
    'Large sorts run in a worker (or sliced on the main thread without one). aria-busy marks the wait, sort-start and sort-end report it and a newer sort cancels the older one.',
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
      onEvent: (event, detail) => log(event + ' ' + JSON.stringify(detail)),
    });
    const big = Array.from({ length: 20000 }, (_, id) => ({
      id,
      name: 'n' + String(id),
      qty: (id * 7919) % 1000,
    }));
    button(
      'Sort 20k rows',
      () =>
        void off
          .sort(big, [{ field: 'qty', direction: 'desc' }], element)
          .then((rows) => log(String(rows?.[0]?.qty))),
    );
  },
});
