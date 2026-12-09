import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A08-F22',
  title: 'Legend events',
  description: 'Clicks are reported and can be cancelled.',
  expectedBehavior:
    'Click an entry: the event with the next hidden list appears below.',
  code: "  series: twoSeries, legend: true, onEvent: 'war-legend-click',",
  props: {
    series: twoSeries,
    legend: true,
    onEvent: 'war-legend-click',
  },
});
