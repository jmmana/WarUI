import { dataviewExample } from '../../lib/data-view-example.js';

export default dataviewExample({
  id: 'DATA-A12-F11',
  title: 'XLSX-Compatible Export',
  expected:
    'xlsx export writes a real workbook with a named sheet, frozen header, auto width and per-column Excel formats. registerExporter adds custom formats.',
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
    button('Export XLSX', () => {
      const result = element.exportData({
        format: 'xlsx',
        xlsxOptions: {
          sheetName: 'People',
          freezeHeader: true,
          autoWidth: true,
        },
      });
      log(
        `${result?.fileName ?? ''} ${String(result?.bytes?.length ?? 0)} bytes`,
      );
    });
  },
});
