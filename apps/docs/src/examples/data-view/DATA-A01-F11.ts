import { dataviewExample } from '../../lib/data-view-example.js';
import { choice, check } from '../../lib/element-example.js';
import { wait } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A01-F11',
  title: 'Request cancellation',
  expected:
    'Superseded requests are aborted; stale results cannot overwrite the latest query. Cancel restores the previous state.',
  controls: [
    choice('concurrency', 'Concurrency', 'latest-wins', [
      'latest-wins',
      'queue',
      'parallel',
    ]),
    check('random', 'Random response order'),
  ],
  setup(element, values, log, button) {
    element.keyField = 'id';

    element.concurrency = values.concurrency as
      'latest-wins' | 'queue' | 'parallel';
    element.onRequestCancelled = () => log('Request cancelled');
    element.data = async ({ signal, query }) => {
      await wait(
        values.random ? Math.round(Math.random() * 2000) : 1500,
        signal,
      );
      return [{ id: 1, name: String(query.search ?? 'All products') }];
    };
    const input = document.createElement('input');
    input.setAttribute('aria-label', 'Search products');
    input.addEventListener('input', () => {
      element.query = { search: input.value };
      void element.load();
    });
    element.after(input);
    button('cancel()', () => element.cancel());
  },
});
