import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A17-F18',
  title: 'Keyboard-operable legend with series toggling',
  description: 'The legend is operable from the keyboard.',
  expectedBehavior:
    'Arrows move between entries; Enter or Space toggles the series.',
  code: "  series: twoSeries, legend: true, onEvent: 'war-series-visibility',",
  props: {
    series: twoSeries,
    legend: true,
    onEvent: 'war-series-visibility',
  },
});
