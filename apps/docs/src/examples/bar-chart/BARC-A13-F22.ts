import { barChartExample, mixed } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A13-F22',
  title: 'Horizontal and below zero',
  description: 'Horizontal and below zero.',
  expectedBehavior: 'Drag horizontally, through zero to negative.',
  code: "  editing: { enabled: true, allowNegative: true }, data: mixed, orientation: 'horizontal', baseline: 0,",
  props: {
    editing: { enabled: true, allowNegative: true },
    data: mixed,
    orientation: 'horizontal',
    baseline: 0,
  },
});
