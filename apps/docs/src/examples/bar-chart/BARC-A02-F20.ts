import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A02-F20',
  title: 'Stack-aware tooltip',
  description: 'One tooltip with total and shares.',
  expectedBehavior: 'Hover a stack to see both parts and the total.',
  code: "  series: twoSeries, stacked: true, tooltipMode: 'shared', tooltipOptions: { showTotal: true, showPercent: true },",
  props: {
    series: twoSeries,
    stacked: true,
    tooltipMode: 'shared',
    tooltipOptions: { showTotal: true, showPercent: true },
  },
});
