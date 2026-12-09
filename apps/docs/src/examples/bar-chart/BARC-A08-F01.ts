import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A08-F01',
  title: 'Basic legend',
  description: 'Name every series.',
  expectedBehavior: 'The legend sits under the chart.',
  code: '  series: twoSeries,\n  legend: true,',
  props: {
    series: twoSeries,
    legend: true,
  },
});
