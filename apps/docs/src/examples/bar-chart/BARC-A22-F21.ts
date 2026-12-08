import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A22-F21',
  title: 'Share',
  description: 'Web Share with a download fallback.',
  expectedBehavior: 'Press Share.',
  code: "  exportOptions: { toolbar: ['share'] }, onEvent: 'war-export-end',",
  props: { exportOptions: { toolbar: ['share'] }, onEvent: 'war-export-end' },
});
