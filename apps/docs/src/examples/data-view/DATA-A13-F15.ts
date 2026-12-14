import { dataviewExample } from '../../lib/data-view-example.js';
import { renderToString, isServer } from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A13-F15',
  title: 'Server-Side Rendering',
  expected:
    'renderToString and renderToStream produce escaped first-window markup without a DOM. serializeState embeds the state for the client.',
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
    const html = renderToString({
      items,
      columns: [{ field: 'name' }],
      getItemId: (item) => item.id,
      ssr: { initialWindow: 5, serializeState: true },
    });
    log(isServer() ? 'server' : 'browser');
    button('Show markup', () => log(html));
  },
});
