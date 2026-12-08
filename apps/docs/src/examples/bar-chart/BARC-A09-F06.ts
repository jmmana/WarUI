import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A09-F06',
  title: 'Sorted tooltip',
  description: 'Order rows by value.',
  expectedBehavior: 'The smallest value is listed first.',
  code: "  series: twoSeries, tooltipMode: 'shared', tooltipOptions: { sort: 'asc' },",
  props: {
    series: twoSeries,
    tooltipMode: 'shared',
    tooltipOptions: { sort: 'asc' },
  },
});
