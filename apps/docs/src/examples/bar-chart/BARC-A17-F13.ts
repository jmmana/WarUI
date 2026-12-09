import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A17-F13',
  title: 'Table totals and sorting',
  description: 'Stacked tables add totals.',
  expectedBehavior: 'Click a column header to sort.',
  code: '  series: twoSeries, stacked: true, showDataTable: true,',
  props: { series: twoSeries, stacked: true, showDataTable: true },
});
