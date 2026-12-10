import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A26-F22',
  title: 'Edge and worker rendering',
  description: 'renderToSVG needs no DOM and runs in workers.',
  expectedBehavior: 'The output is identical to Node.',
  code: '  // renderToSVG(options)',
  props: {
    data: [
      { m: 'Q1', a: 20 },
      { m: 'Q2', a: 25 },
    ],
    categoryKey: 'm',
    valueKey: 'a',
  },
});
