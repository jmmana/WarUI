import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A26-F10',
  title: 'Solid adapter with fine-grained updates',
  description: 'solidBinding applies only the keys that changed.',
  expectedBehavior: 'Unchanged props cause no update.',
  code: '  // const apply = solidBinding(chart); apply(props)',
  props: {
    data: [
      { m: 'Q1', a: 20 },
      { m: 'Q2', a: 25 },
    ],
    categoryKey: 'm',
    valueKey: 'a',
  },
});
