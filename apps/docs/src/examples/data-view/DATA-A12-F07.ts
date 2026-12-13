import { dataviewExample } from '../../lib/data-view-example.js';

export default dataviewExample({
  id: 'DATA-A12-F07',
  title: 'Export Column Mapping and Value Formatters',
  expected:
    'exportHeader, exportValue, exportable and exportFormats shape each column. columnMap overrides per call.',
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
    element.rowColumns = [
      {
        field: 'id',
        exportHeader: 'Identifier',
        exportValue: (row) => `#${String(row.id)}`,
      },
      { field: 'name', exportable: false },
    ];
    button('Export', () => log(element.exportData()?.content ?? ''));
  },
});
