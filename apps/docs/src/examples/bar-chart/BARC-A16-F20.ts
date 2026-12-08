import { barChartExample, budget } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A16-F20',
  title: 'Actual against target',
  description: 'Compare each bar with a field.',
  expectedBehavior:
    'Every bar misses its budget; the label gives the percentage.',
  code: "  encoding: { target: { key: 'budget' }, legend: true }, data: budget,",
  props: {
    encoding: { target: { key: 'budget' }, legend: true },
    data: budget,
  },
});
