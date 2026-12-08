import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A07-F18',
  title: 'Percentage labels',
  description: 'Shares of each stack that add up to 100.',
  expectedBehavior:
    'The two segments of a month show percentages that sum to 100%.',
  code: "  series: twoSeries, stacked: true, dataLabels: { valueType: 'percent' },",
  props: {
    series: twoSeries,
    stacked: true,
    dataLabels: { valueType: 'percent' },
  },
});
