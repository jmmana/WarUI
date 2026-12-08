import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A21-F07',
  title: 'Scheduling modes',
  description: 'Scheduling modes.',
  expectedBehavior: 'Debounce waits for quiet, but at most 5 seconds.',
  code: "  liveRender: { mode: 'debounce', debounceMs: 800, maxWaitMs: 5000 }, onEvent: 'war-render-committed', buttons: [['Add 3 times', (c) => [1, 2, 3].forEach((i) => c.appendData({ month: `D${i}${Date.now() % 100}`, sales: 30 * i }))]],",
  props: {
    liveRender: { mode: 'debounce', debounceMs: 800, maxWaitMs: 5000 },
    onEvent: 'war-render-committed',
    buttons: [
      [
        'Add 3 times',
        (c) =>
          [1, 2, 3].forEach((i) =>
            c.appendData({ month: `D${i}${Date.now() % 100}`, sales: 30 * i }),
          ),
      ],
    ],
  },
});
