import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A02-F01',
  title: 'Grouped bars',
  description: 'Series side by side.',
  expectedBehavior: 'Two bars per month.',
  code: '  series: twoSeries, legend: true,',
  props: { series: twoSeries, legend: true },
});
