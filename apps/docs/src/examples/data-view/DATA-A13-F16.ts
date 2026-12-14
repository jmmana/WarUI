import { dataviewExample } from '../../lib/data-view-example.js';
import { createDataView, hydrate, renderToString } from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A13-F16',
  title: 'Hydration Without Re-render',
  expected:
    'hydrate checks the server markup, mounts the live view once under the chosen strategy and then removes the static copy. A count mismatch calls onMismatch.',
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
    const options = {
      items,
      columns: [{ field: 'name' as const }],
      getItemId: (item: (typeof items)[number]) => item.id,
    };
    host.innerHTML = renderToString({ ...options, items: items.slice(0, 5) });
    const view = createDataView(options);
    host.addEventListener('hydrated', () => log('hydrated'));
    button('Hydrate on interaction', () => {
      hydrate(host, view, {
        strategy: 'eager',
        onMismatch: (detail) => log(JSON.stringify(detail)),
      });
    });
  },
});
