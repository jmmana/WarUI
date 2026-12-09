import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A22-F11',
  title: 'Print',
  description: 'Print only the chart.',
  expectedBehavior: 'Press Print.',
  code: "  exportOptions: { toolbar: ['print'] }, onEvent: 'war-export-end',",
  props: { exportOptions: { toolbar: ['print'] }, onEvent: 'war-export-end' },
});
