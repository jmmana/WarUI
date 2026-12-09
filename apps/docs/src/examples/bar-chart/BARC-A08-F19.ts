import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A08-F19',
  title: 'Floating legend',
  description: 'The legend sits over a corner of the plot.',
  expectedBehavior: 'The legend takes no space under the chart.',
  code: "  series: twoSeries, legend: { floating: 'top-start', orientation: 'vertical' },",
  props: {
    series: twoSeries,
    legend: { floating: 'top-start', orientation: 'vertical' },
  },
});
