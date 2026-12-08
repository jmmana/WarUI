import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A08-F07',
  title: 'Toggle series',
  description: 'Click an entry to hide a series.',
  expectedBehavior: 'Clicking Costs removes its bars and rescales.',
  code: '  series: twoSeries, legend: true,',
  props: { series: twoSeries, legend: true },
});
