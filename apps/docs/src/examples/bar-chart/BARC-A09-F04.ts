import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A09-F04',
  title: 'Shared category tooltip',
  description: 'One tooltip for all series of a category.',
  expectedBehavior: 'Hover a bar to see sales and costs together.',
  code: "  series: twoSeries,\n  tooltipMode: 'shared',\n  legend: true,",
  props: {
    series: twoSeries,
    tooltipMode: 'shared',
    legend: true,
  },
});
