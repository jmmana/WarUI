import { dataviewExample } from '../../lib/data-view-example.js';

export default dataviewExample({
  id: 'DATA-A12-F05',
  title: 'JSON Export',
  expected:
    'JSON export gives an array or grouped shape, optional meta, indentation and ISO or epoch dates.',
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
    button('Export JSON', () =>
      log(
        element.exportData({
          format: 'json',
          jsonOptions: { includeMeta: true, space: 2 },
        })?.content ?? '',
      ),
    );
  },
});
