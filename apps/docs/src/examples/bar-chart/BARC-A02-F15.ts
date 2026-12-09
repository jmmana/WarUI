import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A02-F15',
  title: 'Stack order',
  description: 'Order the segments by value.',
  expectedBehavior: 'The largest segment sits at the base.',
  code: "  series: twoSeries, stacked: true, stackOrder: 'descending',",
  props: { series: twoSeries, stacked: true, stackOrder: 'descending' },
});
