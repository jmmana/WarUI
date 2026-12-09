import { barChartExample, many } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A20-F17',
  title: 'OffscreenCanvas rendering',
  description: 'OffscreenCanvas rendering.',
  expectedBehavior: 'Drawing happens in a worker where the browser can.',
  code: "  data: many(2000), performance: { renderMode: 'canvas', offscreen: { enabled: true } }, onEvent: 'war-offscreen-fallback',",
  props: {
    data: many(2000),
    performance: { renderMode: 'canvas', offscreen: { enabled: true } },
    onEvent: 'war-offscreen-fallback',
  },
});
