import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A21-F01',
  title: 'Append a live point',
  description: 'Append a live point.',
  expectedBehavior: 'Each click adds one bar without reloading the data.',
  code: "  buttons: [['Add point', (c) => c.appendData({ month: `P${c.data.length}-${Date.now() % 1000}`, sales: Math.round(Math.random() * 90) })]], onEvent: 'war-data-appended',",
  props: {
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
    onEvent: 'war-data-appended',
  },
});
