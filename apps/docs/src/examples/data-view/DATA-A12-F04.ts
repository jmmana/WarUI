import { dataviewExample } from '../../lib/data-view-example.js';

export default dataviewExample({
  id: 'DATA-A12-F04',
  title: 'CSV Export',
  expected:
    'CSV honours delimiter, line ending, BOM and quoting. Formula cells are neutralised. war-before-export can cancel.',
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
    button('Export CSV', () =>
      log(
        element.exportData({ format: 'csv', csvOptions: { bom: true } })
          ?.content ?? 'cancelled',
      ),
    );
  },
});
