import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A01-F20',
  title: 'Custom baseline',
  description: 'Bars grow from a target value.',
  expectedBehavior: 'Months below 60 hang under the line.',
  code: '  baseline: 60, grid: true,',
  props: { baseline: 60, grid: true },
});
