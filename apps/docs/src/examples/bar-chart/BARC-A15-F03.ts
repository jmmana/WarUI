import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A15-F03',
  title: 'Light and dark themes',
  description: 'Colors come from theme tokens.',
  expectedBehavior: 'Switch the site theme and the chart follows.',
  code: '  series: twoSeries,\n  legend: true,\n  grid: true,',
  props: {
    series: twoSeries,
    legend: true,
    grid: true,
  },
});
