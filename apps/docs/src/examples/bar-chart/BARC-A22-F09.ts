import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A22-F09',
  title: 'Copy image',
  description: 'PNG to the clipboard.',
  expectedBehavior: 'Press Copy image and paste.',
  code: "  exportOptions: { toolbar: ['copy'] }, onEvent: 'war-export-end',",
  props: { exportOptions: { toolbar: ['copy'] }, onEvent: 'war-export-end' },
});
