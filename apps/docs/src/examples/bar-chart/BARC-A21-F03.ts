import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A21-F03',
  title: 'Time sliding window',
  description: 'Time sliding window.',
  expectedBehavior: 'Only the last 10 seconds stay.',
  code: "  data: [{ month: 'start', sales: 40, at: Date.now() }], streaming: { window: { duration: 10000, timeField: 'at', anchor: 'latest' } }, buttons: [['Add point', (c) => c.appendData({ month: `P${c.data.length}-${Date.now() % 1000}`, sales: Math.round(Math.random() * 90), at: Date.now() })]], onEvent: 'war-data-appended',",
  props: {
    data: [{ month: 'start', sales: 40, at: Date.now() }],
    streaming: {
      window: { duration: 10000, timeField: 'at', anchor: 'latest' },
    },
    buttons: [
      [
        'Add point',
        (c) =>
          c.appendData({
            month: `P${c.data.length}-${Date.now() % 1000}`,
            sales: Math.round(Math.random() * 90),
            at: Date.now(),
          }),
      ],
    ],
    onEvent: 'war-data-appended',
  },
});
