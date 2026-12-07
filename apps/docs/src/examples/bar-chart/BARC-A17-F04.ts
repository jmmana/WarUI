import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A17-F04',
  title: 'Arrow-key navigation',
  description: 'Move between bars from the keyboard.',
  expectedBehavior: 'Tab to a bar, then use the arrows, Home and End.',
  code: '  series: twoSeries,\n  legend: true,',
  props: {
    series: twoSeries,
    legend: true,
  },
});
