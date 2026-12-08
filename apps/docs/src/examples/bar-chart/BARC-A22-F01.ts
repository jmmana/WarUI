import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A22-F01',
  title: 'PNG export',
  description: 'Download an image.',
  expectedBehavior: 'Press PNG.',
  code: "  exportOptions: { toolbar: ['png'] }, onEvent: 'war-export-end',",
  props: { exportOptions: { toolbar: ['png'] }, onEvent: 'war-export-end' },
});
