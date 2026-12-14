import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';
import { products, wait } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A01-F15',
  title: 'Pluggable data-provider contract',
  expected:
    'Every query change calls load() with a versioned query and a reason; the response { items, total } drives the rows.',
  controls: [choice('search', 'Search text', '', ['', 'a', 'pro'])],
  setup(element, values, log, button) {
    element.keyField = 'id';
    element.onQueryChange = (query) => log(JSON.stringify(query));
    element.dataProvider = {
      async load({ signal, query }, context) {
        await wait(150, signal);
        const text = String(query.search ?? '');
        const rows = products(40).filter((row) => row.name.includes(text));
        log(`${context.reason}: ${JSON.stringify(query)}`);
        return { items: rows.slice(0, 10), total: rows.length };
      },
    };
    element.query = { search: String(values.search) };
    button('Next query', () => {
      element.query = { search: 'Product 1' };
    });
  },
});
