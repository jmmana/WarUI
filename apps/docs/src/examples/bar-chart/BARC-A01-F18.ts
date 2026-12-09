import { barChartExample, mixed } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A01-F18',
  title: 'Zero Baseline for Mixed Positive and Negative Values',
  description: 'Positive and negative values share a zero line.',
  expectedBehavior: 'Bars grow up or down from zero.',
  code: '  data: mixed, grid: true,',
  props: {
    data: mixed,
    grid: true,
  },
});
