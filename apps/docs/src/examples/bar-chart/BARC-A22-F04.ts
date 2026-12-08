import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A22-F04',
  title: 'JSON export',
  description: 'The processed data as JSON.',
  expectedBehavior: 'Press JSON.',
  code: "  exportOptions: { toolbar: ['json'] }, onEvent: 'war-export-end', series: twoSeries,",
  props: {
    exportOptions: { toolbar: ['json'] },
    onEvent: 'war-export-end',
    series: twoSeries,
  },
});
