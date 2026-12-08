import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A10-F03',
  title: 'Hover scope',
  description: 'Light up a whole series.',
  expectedBehavior: 'Hovering a bar keeps its series lit.',
  code: "  series: twoSeries, hover: { scope: 'series' },",
  props: { series: twoSeries, hover: { scope: 'series' } },
});
