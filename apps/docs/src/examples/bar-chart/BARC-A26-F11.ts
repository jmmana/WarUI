import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A26-F11',
  title: 'Cross-adapter parity viewer',
  description: 'The same options render through every adapter.',
  expectedBehavior: 'All tabs show identical output.',
  code: '  // renderToSVG(options).svg',
  props: {
    data: [
      { m: 'Q1', a: 20 },
      { m: 'Q2', a: 25 },
    ],
    categoryKey: 'm',
    valueKey: 'a',
  },
});
