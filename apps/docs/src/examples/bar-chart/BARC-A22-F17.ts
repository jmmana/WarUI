import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A22-F17',
  title: 'CSV safety',
  description: 'Delimiter, BOM and formula protection.',
  expectedBehavior: 'The first cell is prefixed so it cannot run.',
  code: "  exportOptions: { toolbar: ['csv'], delimiter: ';', bom: true }, onEvent: 'war-export-end', data: [{ month: '=1+1', sales: 5 }],",
  props: {
    exportOptions: { toolbar: ['csv'], delimiter: ';', bom: true },
    onEvent: 'war-export-end',
    data: [{ month: '=1+1', sales: 5 }],
  },
});
