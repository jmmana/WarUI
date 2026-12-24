import { button, lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A10-F03',
  title: 'Reset zoom',
  description:
    'Starts on March to August. A button, a double click, 0 or Escape return to that window.',
  expectedBehavior:
    'After zooming, "Reset zoom" appears; using it shows March to August again.',
  code: "  zoom: { resetTarget: 'initial' },\n  viewport: { x: ['Mar', 'Aug'] },",
  props: {
    zoom: { resetTarget: 'initial' },
    viewport: { x: ['Mar', 'Aug'] },
    setup: (chart, target) => {
      button(target, 'Call resetZoom()', () => chart.resetZoom());
    },
  },
});
