import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A29-F07',
  title: 'Style nonce and CSSOM-only styling',
  description:
    'Style elements carry the configured nonce; with injection off none is created.',
  expectedBehavior:
    'WarBarChart.createStyle returns an element whose nonce matches, or undefined when injectBaseStyles is false.',
  code: '  // WarBarChart.createStyle(document, css, nonce, injectBaseStyles)',
  props: {
    data: [
      { m: 'Q1', a: 20 },
      { m: 'Q2', a: 25 },
    ],
    categoryKey: 'm',
    valueKey: 'a',
  },
});
