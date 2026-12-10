import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A26-F15',
  title: 'Accessible static SVG with data-table fallback',
  description: 'renderToHTML adds a captioned, locale-formatted table.',
  expectedBehavior: 'The SVG has role img and aria-labelledby.',
  code: '  // renderToHTML({ ...options, locale: "de" })',
  props: {
    data: [
      { m: 'Q1', a: 20 },
      { m: 'Q2', a: 25 },
    ],
    categoryKey: 'm',
    valueKey: 'a',
  },
});
