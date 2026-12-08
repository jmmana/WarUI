import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A08-F08',
  title: 'Isolate a series',
  description: 'Click keeps only one series.',
  expectedBehavior: 'Click Sales to isolate it, again to restore.',
  code: "  series: twoSeries, legend: { clickMode: 'isolate' },",
  props: { series: twoSeries, legend: { clickMode: 'isolate' } },
});
