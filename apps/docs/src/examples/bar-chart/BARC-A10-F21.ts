import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A10-F21',
  title: 'Stack payload',
  description: 'Events describe the segment of the stack.',
  expectedBehavior:
    'Click a segment: start, end, total and percent appear below.',
  code: "  series: twoSeries, stacked: true, onEvent: 'war-bar-click',",
  props: {
    series: twoSeries,
    stacked: true,
    onEvent: 'war-bar-click',
  },
});
