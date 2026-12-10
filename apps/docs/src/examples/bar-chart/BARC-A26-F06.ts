import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A26-F06',
  title: 'Ref and imperative handle across adapters',
  description: 'getInstance() gives every adapter the same imperative surface.',
  expectedBehavior: 'The ref exposes the same methods in each framework.',
  code: '  // ref.current.getInstance().describeLayout()',
  props: {
    data: [
      { m: 'Q1', a: 20 },
      { m: 'Q2', a: 25 },
    ],
    categoryKey: 'm',
    valueKey: 'a',
  },
});
