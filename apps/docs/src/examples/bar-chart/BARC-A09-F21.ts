import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A09-F21',
  title: 'Keyboard tooltip',
  description: 'Focus shows the tooltip and arrows move it.',
  expectedBehavior:
    'Tab into the chart, move with arrows, press Escape to hide it.',
  code: '  series: twoSeries, legend: false,',
  props: {
    series: twoSeries,
    legend: false,
  },
});
