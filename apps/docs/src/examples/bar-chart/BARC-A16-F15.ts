import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A16-F15',
  title: 'Precedence',
  description:
    'Rules override thresholds; ranks and the callback override rules.',
  expectedBehavior: 'April is info blue although the threshold says green.',
  code: "  encoding: { threshold: { value: 60 }, rules: [{ op: 'gt', value: 90, color: 'token:info', label: 'Record' }], legend: true },",
  props: {
    encoding: {
      threshold: { value: 60 },
      rules: [{ op: 'gt', value: 90, color: 'token:info', label: 'Record' }],
      legend: true,
    },
  },
});
