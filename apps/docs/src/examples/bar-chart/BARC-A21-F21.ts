import { barChartExample, ticker } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A21-F21',
  title: 'Background tab catch-up',
  description: 'Background tab catch-up.',
  expectedBehavior: 'Switch tabs or scroll away: renders wait, data is kept.',
  code: "  streaming: { source: ticker, maxPoints: 8 }, liveRender: { pauseWhenHidden: true, offscreenBehavior: 'pause' }, onEvent: 'war-visibility-changed',",
  props: {
    streaming: { source: ticker, maxPoints: 8 },
    liveRender: { pauseWhenHidden: true, offscreenBehavior: 'pause' },
    onEvent: 'war-visibility-changed',
  },
});
