import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A21-F20',
  title: 'Stale data indicator',
  description: 'Stale data indicator.',
  expectedBehavior: 'Three seconds without data dims the chart.',
  code: "  streaming: { staleAfterMs: 3000 }, onEvent: 'war-stale-state-changed', buttons: [['Add point', (c) => c.appendData({ month: `P${c.data.length}-${Date.now() % 1000}`, sales: Math.round(Math.random() * 90) })]],",
  props: {
    streaming: { staleAfterMs: 3000 },
    onEvent: 'war-stale-state-changed',
    buttons: [
      [
        'Add point',
        (c) =>
          c.appendData({
            month: `P${c.data.length}-${Date.now() % 1000}`,
            sales: Math.round(Math.random() * 90),
          }),
      ],
    ],
  },
});
