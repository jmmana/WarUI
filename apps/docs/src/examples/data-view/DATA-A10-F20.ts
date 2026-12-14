import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A10-F20',
  title: 'Runtime locale switching without data reload',
  expected:
    'setLocale updates messages, formats, collation and direction in place. Selection, filters and focus are kept; in client mode no data is fetched. war-locale-change reports previous and next locale and direction.',
  controls: [
    choice('refetch', 'localeChangeRefetch', 'auto', [
      'never',
      'auto',
      'always',
    ]),
  ],
  attributes: () => [
    ['layout', 'table'],
    ['dir', 'auto'],
  ],
  setup(element, values, log, button) {
    element.keyField = 'id';
    element.formatting = { localeChangeRefetch: values.refetch as 'auto' };
    element.rowColumns = [
      { field: 'name', header: 'Name' },
      { field: 'qty', header: 'Quantity', format: 'number' },
    ];
    element.data = Array.from({ length: 1000 }, (_, id) => ({
      id,
      name: `Item ${id}`,
      qty: id * 1234.5,
    }));
    element.addEventListener('war-locale-change', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
    for (const tag of ['en', 'ar', 'ja', 'de', 'he'])
      button(`Switch to ${tag}`, () => void element.setLocale(tag));
  },
});
