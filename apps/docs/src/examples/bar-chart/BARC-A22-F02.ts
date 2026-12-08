import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A22-F02',
  title: 'SVG export',
  description: 'A standalone vector file.',
  expectedBehavior: 'Press SVG and open the file.',
  code: "  exportOptions: { toolbar: ['svg'] }, onEvent: 'war-export-end',",
  props: { exportOptions: { toolbar: ['svg'] }, onEvent: 'war-export-end' },
});
