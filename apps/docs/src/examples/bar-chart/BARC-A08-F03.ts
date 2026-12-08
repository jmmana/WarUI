import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A08-F03',
  title: 'Legend alignment',
  description: 'Align legend entries.',
  expectedBehavior: 'Entries sit at the end, above the chart.',
  code: "  series: twoSeries, legend: { position: 'top', align: 'end' },",
  props: { series: twoSeries, legend: { position: 'top', align: 'end' } },
});
