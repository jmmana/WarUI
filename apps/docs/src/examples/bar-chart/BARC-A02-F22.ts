import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A02-F22',
  title: 'Horizontal layouts',
  description: 'Stacks work horizontally.',
  expectedBehavior: 'Horizontal stacks with totals.',
  code: "  series: twoSeries, orientation: 'horizontal', stacked: true, stackTotals: true,",
  props: {
    series: twoSeries,
    orientation: 'horizontal',
    stacked: true,
    stackTotals: true,
  },
});
