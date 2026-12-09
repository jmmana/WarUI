import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A21-F02',
  title: 'Append and shift',
  description: 'Append and shift.',
  expectedBehavior: 'At 6 bars the oldest leaves as a new one arrives.',
  code: "  streaming: { maxPoints: 6 }, buttons: [['Add point', (c) => c.appendData({ month: `P${c.data.length}-${Date.now() % 1000}`, sales: Math.round(Math.random() * 90) })], ['Shift', (c) => c.shiftData()]], onEvent: 'war-data-shifted',",
  props: {
    streaming: { maxPoints: 6 },
    buttons: [
      [
        'Add point',
        (c) =>
          c.appendData({
            month: `P${c.data.length}-${Date.now() % 1000}`,
            sales: Math.round(Math.random() * 90),
          }),
      ],
      ['Shift', (c) => c.shiftData()],
    ],
    onEvent: 'war-data-shifted',
  },
});
