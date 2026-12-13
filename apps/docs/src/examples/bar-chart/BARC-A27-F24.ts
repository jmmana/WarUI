import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A27-F24',
  title: 'Framework wrappers with API parity',
  description:
    'The same chart through each wrapper; getInstance() returns the element from a React ref, Vue template ref or Angular directive.',
  expectedBehavior:
    'Every framework tab renders identically and the instance exposes the same methods.',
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
