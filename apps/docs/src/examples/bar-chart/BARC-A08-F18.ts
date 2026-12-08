import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A08-F18',
  title: 'Legend announcements',
  description: 'Visibility changes are read to screen readers.',
  expectedBehavior:
    'Toggling a series announces its state and how many remain visible.',
  code: '  series: twoSeries, legend: { announce: true },',
  props: {
    series: twoSeries,
    legend: { announce: true },
  },
});
