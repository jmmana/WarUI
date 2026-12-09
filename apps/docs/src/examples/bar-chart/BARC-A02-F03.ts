import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A02-F03',
  title: 'Stacked bars',
  description: 'Stack several series to show totals.',
  expectedBehavior: 'Costs sit on top of sales.',
  code: '  series: twoSeries,\n  stacked: true,\n  legend: true,',
  props: {
    series: twoSeries,
    stacked: true,
    legend: true,
  },
});
