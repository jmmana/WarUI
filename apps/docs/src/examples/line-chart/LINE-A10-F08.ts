import { lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A10-F08',
  title: 'Keyboard zoom and pan',
  description:
    'Focus the plot: + and - zoom, the arrows pan (with Shift, five times as far), Home and End jump to the ends, 0 resets.',
  expectedBehavior:
    'Each key changes the window, and the new range is announced once the keys stop.',
  code: "  zoom: { keyboard: { arrows: 'pan', panStep: 0.25 } },\n  viewport: { x: ['Mar', 'Aug'] },",
  props: {
    zoom: { keyboard: { arrows: 'pan', panStep: 0.25 } },
    viewport: { x: ['Mar', 'Aug'] },
  },
});
