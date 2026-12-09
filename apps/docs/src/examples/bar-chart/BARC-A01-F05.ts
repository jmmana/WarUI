import { barChartExample, many } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A01-F05',
  title: 'Canvas Renderer',
  description: 'The canvas renderer for many bars.',
  expectedBehavior: 'The bars are painted on one canvas.',
  code: "  data: many(600), performance: { renderMode: 'canvas' },",
  props: {
    data: many(600),
    performance: { renderMode: 'canvas' },
  },
});
