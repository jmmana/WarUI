import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A22-F10',
  title: 'Copy data',
  description: 'Tab separated rows for spreadsheets.',
  expectedBehavior: 'Press Copy data and paste into a sheet.',
  code: "  exportOptions: { toolbar: ['copy-data'] }, onEvent: 'war-export-end',",
  props: {
    exportOptions: { toolbar: ['copy-data'] },
    onEvent: 'war-export-end',
  },
});
