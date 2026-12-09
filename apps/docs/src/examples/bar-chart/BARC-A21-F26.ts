import { barChartExample, ticker } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A21-F26',
  title: 'Render stats and adaptive throttle',
  description: 'Render stats and adaptive throttle.',
  expectedBehavior: 'Each commit reports its time and the throttle in use.',
  code: "  streaming: { source: ticker, maxPoints: 8 }, liveRender: { stats: true, throttleMs: 500, adaptive: { enabled: true, targetFrameMs: 16, maxThrottleMs: 4000 } }, onEvent: 'war-render-stats',",
  props: {
    streaming: { source: ticker, maxPoints: 8 },
    liveRender: {
      stats: true,
      throttleMs: 500,
      adaptive: { enabled: true, targetFrameMs: 16, maxThrottleMs: 4000 },
    },
    onEvent: 'war-render-stats',
  },
});
