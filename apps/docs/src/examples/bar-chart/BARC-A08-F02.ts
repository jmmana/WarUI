import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A08-F02',
  title: 'Legend position',
  description: 'Put the legend on a side.',
  expectedBehavior: 'The legend sits on the right.',
  code: "  series: twoSeries, legend: { position: 'right' },",
  props: { series: twoSeries, legend: { position: 'right' } },
});
