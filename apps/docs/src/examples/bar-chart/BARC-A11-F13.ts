import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A11-F13',
  title: 'Viewport API',
  description: 'Move the window from code.',
  expectedBehavior: 'Press the buttons below the chart.',
  code: "  data: days, zoom: { enabled: true }, onEvent: 'war-viewport-change', buttons: [['Show D25 to D36', (c) => c.setViewport({ start: 24, end: 36 })], ['Zoom in', (c) => c.zoomBy(0.5)], ['Reset', (c) => c.resetZoom()]],",
  props: {
    data: days,
    zoom: { enabled: true },
    onEvent: 'war-viewport-change',
    buttons: [
      ['Show D25 to D36', (c) => c.setViewport({ start: 24, end: 36 })],
      ['Zoom in', (c) => c.zoomBy(0.5)],
      ['Reset', (c) => c.resetZoom()],
    ],
  },
});
