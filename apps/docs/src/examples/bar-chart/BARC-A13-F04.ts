import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A13-F04',
  title: 'Minimum and maximum',
  description: 'Minimum and maximum.',
  expectedBehavior: 'Values stay between 0 and 100.',
  code: "  editing: { enabled: true, min: 0, max: 100 }, valueAxis: { max: 130, min: 0 }, onEvent: 'war-value-clamped',",
  props: {
    editing: { enabled: true, min: 0, max: 100 },
    valueAxis: { max: 130, min: 0 },
    onEvent: 'war-value-clamped',
  },
});
