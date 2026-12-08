import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A02-F04',
  title: 'Stack totals',
  description: 'Total above each stack.',
  expectedBehavior: 'Each month shows sales plus costs.',
  code: '  series: twoSeries, stacked: true, stackTotals: true,',
  props: { series: twoSeries, stacked: true, stackTotals: true },
});
