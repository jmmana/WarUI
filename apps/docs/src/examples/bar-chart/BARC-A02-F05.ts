import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A02-F05',
  title: 'Percent stacked',
  description: 'Every stack fills 100%.',
  expectedBehavior: 'All stacks have the same height.',
  code: "  series: twoSeries, layout: 'percent', legend: true,",
  props: { series: twoSeries, layout: 'percent', legend: true },
});
