import { barChartExample, mixed } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A05-F11',
  title: 'Negative color',
  description: 'Negative bars use their own color.',
  expectedBehavior: 'Losses are drawn in the danger color.',
  code: "  data: mixed, valueAxis: { negativeColor: 'var(--war-color-danger)' },",
  props: {
    data: mixed,
    valueAxis: { negativeColor: 'var(--war-color-danger)' },
  },
});
