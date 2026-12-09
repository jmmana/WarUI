import { barChartExample, mixed } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A01-F15',
  title: 'End-only radius',
  description: 'Round only the value end.',
  expectedBehavior: 'Tops are round, bases square, also for negatives.',
  code: "  data: mixed, cornerRadius: 12, cornerRadiusMode: 'end',",
  props: { data: mixed, cornerRadius: 12, cornerRadiusMode: 'end' },
});
