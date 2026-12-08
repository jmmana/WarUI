import { barChartExample, mixed } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A16-F03',
  title: 'Negative values',
  description: 'Losses stand out.',
  expectedBehavior: 'February and April are drawn in the negative color.',
  code: "  encoding: { negative: { color: 'token:warning' }, legend: true }, data: mixed,",
  props: {
    encoding: { negative: { color: 'token:warning' }, legend: true },
    data: mixed,
  },
});
