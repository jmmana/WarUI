import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A01-F04',
  title: 'SVG Renderer',
  description: 'SVG is the default renderer.',
  expectedBehavior: 'Every bar is an element you can inspect and style.',
  code: "  performance: { renderMode: 'svg' },",
  props: {
    performance: { renderMode: 'svg' },
  },
});
