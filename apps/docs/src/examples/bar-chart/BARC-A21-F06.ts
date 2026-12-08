import { barChartExample, ticker } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A21-F06',
  title: 'Throttled rendering',
  description: 'Throttled rendering.',
  expectedBehavior:
    'Data arrives every second; the chart redraws every 3 seconds.',
  code: "  streaming: { source: ticker, maxPoints: 8 }, liveRender: { throttleMs: 3000, trailing: true }, onEvent: 'war-render-committed', buttons: [['Flush', (c) => c.flush()]],",
  props: {
    streaming: { source: ticker, maxPoints: 8 },
    liveRender: { throttleMs: 3000, trailing: true },
    onEvent: 'war-render-committed',
    buttons: [['Flush', (c) => c.flush()]],
  },
});
