import { dataviewExample } from '../../lib/data-view-example.js';
import { createField, createToggle, setTable } from '../../lib/data-view-state-demo.js';

export default dataviewExample({
  id: 'DATA-A12-F11',
  title: 'XLSX-Compatible Export',
  expected:
    'The download is a real workbook: numbers are numbers, dates are dates, the header can stay in view and the rows of each region can fold. Text that looks like a formula stays text.',
  controls: [],
  attributes: () => [['layout', 'table']],
  setup(element, _values, log, button) {
    setTable(element, [
      { id: '007', region: 'North', revenue: 12500.5, share: 0.42, closed: new Date(Date.UTC(2024, 2, 31)) },
      { id: '008', region: 'South', revenue: 9800, share: 0.33, closed: new Date(Date.UTC(2024, 3, 30)) },
      { id: '009', region: 'North', revenue: 7300, share: 0.25, closed: new Date(Date.UTC(2024, 4, 31)) },
    ]);
    element.rowColumns = [
      { field: 'id', header: 'Code' },
      { field: 'region', header: 'Region' },
      { field: 'revenue', header: 'Revenue', excelFormat: '#,##0.00' },
      { field: 'share', header: 'Share', excelFormat: '0%' },
      { field: 'closed', header: 'Closed' },
    ];
    element.stateOptions = {};
    const name = element.ownerDocument.createElement('input');
    name.value = 'Revenue';
    createField(element, 'Sheet name', name);
    const freeze = createToggle(element, 'Freeze header', true);
    const width = createToggle(element, 'Auto width', true);
    const outline = createToggle(element, 'Outline groups', true);
    button('Download .xlsx', () => {
      void element
        .exportDataAsync({
          format: 'xlsx',
          download: true,
          fileName: 'revenue',
          groupBy: 'region',
          xlsxOptions: {
            sheetName: name.value,
            freezeHeader: freeze.checked,
            autoWidth: width.checked,
            outlineGroups: outline.checked,
          },
        } as Parameters<typeof element.exportDataAsync>[0])
        .then((result) => log(`${result?.fileName ?? ''} ${result?.rowCount ?? 0} rows`));
    });
  },
});
