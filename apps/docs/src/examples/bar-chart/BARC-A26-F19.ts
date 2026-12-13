import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A26-F19',
  title: 'Progressive enhancement and no-JS fallback',
  description: 'renderToHTML output is readable with scripting off.',
  expectedBehavior: 'The table is the fallback content.',
  code: '  // renderToHTML(options)',
  props: {
    data: [
      { m: 'Q1', a: 20 },
      { m: 'Q2', a: 25 },
    ],
    categoryKey: 'm',
    valueKey: 'a',
  },
});
