import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A03-F02',
  title: 'Positional tuples',
  description: 'Bind arrays by column index.',
  expectedBehavior: 'Four bars, one per tuple.',
  code: "  data: [['Jan', 42], ['Feb', 78], ['Mar', 61], ['Apr', 93]], categoryKey: 0, valueKey: 1,",
  props: {
    data: [
      ['Jan', 42],
      ['Feb', 78],
      ['Mar', 61],
      ['Apr', 93],
    ],
    categoryKey: 0,
    valueKey: 1,
  },
});
