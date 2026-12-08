import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A08-F21',
  title: 'Values in the legend',
  description: 'Each entry carries its total.',
  expectedBehavior: 'The legend shows the sum of each series.',
  code: "  series: twoSeries, legend: { value: 'sum' },",
  props: {
    series: twoSeries,
    legend: { value: 'sum' },
  },
});
