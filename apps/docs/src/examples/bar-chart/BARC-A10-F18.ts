import { barChartExample, twoSeries } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A10-F18',
  title: 'Keyboard selection',
  description: 'Arrows move between bars and Enter selects.',
  expectedBehavior:
    'Tab into the chart, use arrows, Home and End, then Enter or Space.',
  code: "  series: twoSeries, selectionMode: 'multiple', onEvent: 'war-selection-change',",
  props: {
    series: twoSeries,
    selectionMode: 'multiple',
    onEvent: 'war-selection-change',
  },
});
