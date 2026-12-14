import { choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';

export default datalistExample({
  id: 'DATA-A01-F09',
  title: 'Cancel superseded requests',
  expected:
    'Type into the filter to issue requests with random latency. Latest policy aborts superseded requests; manual abort cancels pending work without showing an error.',
  controls: [choice('policy', 'Cancel policy', 'latest', ['latest', 'none'])],
  setup(list, values, log, button) {
    list.itemKey = 'id';
    list.textField = 'name';
    list.cancelPolicy = values.policy === 'none' ? 'none' : 'latest';
    const input = list.ownerDocument.createElement('input');
    input.type = 'search';
    input.setAttribute('aria-label', 'Filter products');
    input.placeholder = 'Filter products';
    list.before(input);
    let sequence = 0;
    const history: string[] = [];
    const record = (message: string) => {
      history.unshift(message);
      log(history.slice(0, 8).join(' | '));
    };
    list.addEventListener('dataAbort', (event) =>
      record(`Aborted: ${(event as CustomEvent).detail.reason}`),
    );
    const load = () => {
      const query = input.value;
      const id = ++sequence;
      list.dataSource = ({ signal }) =>
        new Promise<unknown[]>((resolve, reject) => {
          record(`Request ${id}: "${query}"`);
          const timer = setTimeout(
            () => {
              record(`Response ${id}`);
              resolve(
                Array.from({ length: 30 }, (_, index) => ({
                  id: index,
                  name: `Product ${index + 1}`,
                })).filter((row) =>
                  row.name.toLowerCase().includes(query.toLowerCase()),
                ),
              );
            },
            200 + Math.random() * 1300,
          );
          signal.addEventListener(
            'abort',
            () => {
              clearTimeout(timer);
              reject(new DOMException('Aborted', 'AbortError'));
            },
            { once: true },
          );
        });
    };
    input.addEventListener('input', load);
    button('Abort pending', () => list.abortPending());
    load();
  },
});
