import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A21-F04',
  title: 'Batch append',
  description: 'Batch append.',
  expectedBehavior: 'Twenty records arrive with a single render.',
  code: "  streaming: { maxPoints: 20 }, onEvent: 'war-render-committed', buttons: [['Add 20', (c) => c.appendData(Array.from({ length: 20 }, (_, i) => ({ month: `B${i}`, sales: 10 + i })))]],",
  props: {
    streaming: { maxPoints: 20 },
    onEvent: 'war-render-committed',
    buttons: [
      [
        'Add 20',
        (c) =>
          c.appendData(
            Array.from({ length: 20 }, (_, i) => ({
              month: `B${i}`,
              sales: 10 + i,
            })),
          ),
      ],
    ],
  },
});
