import { dataviewExample } from '../../lib/data-view-example.js';

export default dataviewExample({
  id: 'DATA-A12-F09',
  title: 'URL Query String Sync',
  expected:
    'Sort, filters, grouping, page and layout sync to the query string with replace or push history. A shared URL restores the same view. Malformed input is rejected.',
  controls: [],
  attributes: () => [['layout', 'table']],
  setup(element, _values, log, button) {
    element.keyField = 'id';
    element.rowColumns = [
      { field: 'id', header: 'ID' },
      { field: 'name', header: 'Name' },
    ];
    element.data = Array.from({ length: 10 }, (_, id) => ({
      id,
      name: `Row ${id}`,
    }));
    element.stateOptions = {
      persistence: { storage: 'url' },
      urlSync: { paramPrefix: 'dv.', historyMode: 'replace' },
    };
    element.addEventListener('war-url-state-change', (event) =>
      log((event as CustomEvent).detail.url),
    );
    button('Sort desc', () =>
      element.setSort({ field: 'name', direction: 'desc' }),
    );
  },
});
