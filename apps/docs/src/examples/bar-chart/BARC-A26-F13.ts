import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A26-F13',
  title: 'Server-side render to static SVG string',
  description: 'renderToSVG returns an SVG string without a DOM.',
  expectedBehavior: 'Browser-only options give warnings, not exceptions.',
  code: '  // const { svg, warnings } = renderToSVG(options)',
  props: {
    data: [
      { m: 'Q1', a: 20 },
      { m: 'Q2', a: 25 },
    ],
    categoryKey: 'm',
    valueKey: 'a',
  },
});
