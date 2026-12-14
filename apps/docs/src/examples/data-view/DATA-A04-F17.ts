import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A04-F17',
  title: 'Unified query state and URL sync',
  expected:
    'Every state change updates the address bar query string. Reloading or pasting the link restores the same view, and tampered parameters are ignored.',
  controls: [
    check('sync', 'urlSync', true),
    choice('mode', 'urlSync.mode', 'replace', ['push', 'replace']),
    choice('prefix', 'paramPrefix', 'dv.', ['dv.', 'view.']),
  ],
  attributes: () => [
    ['layout', 'list'],
    ['searchable', ''],
  ],
  setup(element, values) {
    element.searchable = true;
    element.fieldMap = { title: 'name', subtitle: 'brand' };
    element.sortOptions = [
      { field: 'name', label: 'Name' },
      { field: 'price', label: 'Price' },
    ];
    element.facets = [{ field: 'brand', label: 'Brand', type: 'checkbox' }];
    element.urlSync =
      values.sync === false
        ? undefined
        : {
            mode: String(values.mode ?? 'replace') as 'replace',
            paramPrefix: String(values.prefix ?? 'dv.'),
          };
    element.data = Array.from({ length: 50 }, (_, id) => ({
      id,
      name: `Report ${id}`,
      brand: ['Acme', 'Globex', 'Initech'][id % 3],
      price: 5 + ((id * 13) % 90),
    }));
  },
});
