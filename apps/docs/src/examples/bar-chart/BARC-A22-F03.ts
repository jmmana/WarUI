import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A22-F03',
  title: 'CSV export',
  description: 'The processed data as CSV.',
  expectedBehavior: 'Press CSV.',
  code: "  exportOptions: { toolbar: ['csv'] }, onEvent: 'war-export-end', series: twoSeries,",
  props: {
    exportOptions: { toolbar: ['csv'] },
    onEvent: 'war-export-end',
    series: twoSeries,
  },
});
