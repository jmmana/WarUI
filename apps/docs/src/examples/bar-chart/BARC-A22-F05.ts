import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A22-F05',
  title: 'Export toolbar',
  description: 'Buttons above the chart.',
  expectedBehavior: 'Use any of them.',
  code: "  exportOptions: { toolbar: ['png', 'svg', 'csv', 'json'] }, onEvent: 'war-export-end',",
  props: {
    exportOptions: { toolbar: ['png', 'svg', 'csv', 'json'] },
    onEvent: 'war-export-end',
  },
});
