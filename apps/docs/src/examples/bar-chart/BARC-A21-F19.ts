import { barChartExample, ticker } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A21-F19',
  title: 'Stream source adapter',
  description: 'Stream source adapter.',
  expectedBehavior: 'A subscribe function feeds the chart until disconnected.',
  code: "  streaming: { source: ticker, maxPoints: 8 }, onEvent: 'war-data-appended', buttons: [['Disconnect', (c) => c.disconnectSource()], ['Connect', (c) => c.connectSource()]],",
  props: {
    streaming: { source: ticker, maxPoints: 8 },
    onEvent: 'war-data-appended',
    buttons: [
      ['Disconnect', (c) => c.disconnectSource()],
      ['Connect', (c) => c.connectSource()],
    ],
  },
});
