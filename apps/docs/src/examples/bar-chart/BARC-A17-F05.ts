import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A17-F05',
  title: 'Cross-series navigation for grouped and stacked bars',
  description: 'Move across series at one category.',
  expectedBehavior:
    'Up and Down move between series; hidden series are skipped.',
  code: '  series: twoSeries, stacked: true, legend: true,',
  props: {
    series: twoSeries,
    stacked: true,
    legend: true,
  },
});
