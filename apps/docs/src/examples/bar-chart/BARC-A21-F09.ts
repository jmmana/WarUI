import { barChartExample, ticker } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A21-F09',
  title: 'Pause buffer policy',
  description: 'Pause buffer policy.',
  expectedBehavior: 'At most 3 records are queued while paused.',
  code: "  streaming: { source: ticker, maxPoints: 8, pauseButton: true, pauseBuffer: { policy: 'queue', maxSize: 3 } }, onEvent: 'war-buffer-overflow',",
  props: {
    streaming: {
      source: ticker,
      maxPoints: 8,
      pauseButton: true,
      pauseBuffer: { policy: 'queue', maxSize: 3 },
    },
    onEvent: 'war-buffer-overflow',
  },
});
