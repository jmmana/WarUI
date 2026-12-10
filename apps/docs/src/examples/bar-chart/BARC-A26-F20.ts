import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A26-F20',
  title: 'React Server Components rendering',
  description: 'renderToHTML runs on the server and ships no chart JS.',
  expectedBehavior: 'The component renders as static markup.',
  code: '  // const { svg } = renderToHTML(options)',
  props: {
    data: [
      { m: 'Q1', a: 20 },
      { m: 'Q2', a: 25 },
    ],
    categoryKey: 'm',
    valueKey: 'a',
  },
});
