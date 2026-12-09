import { barChartExample, many } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A20-F24',
  title: 'Capability fallback',
  description: 'Capability fallback.',
  expectedBehavior:
    'WebGL is forced off, so the chart falls back to canvas and says so.',
  code: "  data: many(100), performance: { renderMode: 'webgl', fallbackChain: ['webgl', 'canvas', 'svg'], forceCapabilities: { webgl: false } }, onEvent: 'war-fallback',",
  props: {
    data: many(100),
    performance: {
      renderMode: 'webgl',
      fallbackChain: ['webgl', 'canvas', 'svg'],
      forceCapabilities: { webgl: false },
    },
    onEvent: 'war-fallback',
  },
});
