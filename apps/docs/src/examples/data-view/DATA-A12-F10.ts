import { dataviewExample } from '../../lib/data-view-example.js';

export default dataviewExample({
  id: 'DATA-A12-F10',
  title: 'Print-Friendly Output',
  expected:
    'print(options) supports scope, title, orientation, page breaks per group and a column list. Header rows repeat and rows never split across pages.',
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
    element.selectedKeys = [1, 2];
    button('Print selection', () =>
      element.print({
        scope: 'selection',
        title: 'Report',
        orientation: 'landscape',
      }),
    );
  },
});
