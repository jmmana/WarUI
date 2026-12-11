import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A05-F26',
  title: 'Canvas marker renderer',
  description: 'Markers are drawn on a canvas for large series.',
  expectedBehavior: 'No marker nodes in the SVG, canvas present.',
  code: "  markers: { renderer: 'canvas' },",
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    markers: { renderer: 'canvas', selection: 'single' },
    setup: (chart, target) => {},
  },
});
