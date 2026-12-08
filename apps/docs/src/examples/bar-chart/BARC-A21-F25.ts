import { barChartExample, ticker } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A21-F25',
  title: 'Snapshot the live window',
  description: 'Snapshot the live window.',
  expectedBehavior: 'Capture the data on screen without stopping the stream.',
  code: "  streaming: { source: ticker, maxPoints: 8 }, onEvent: 'war-snapshot-taken', buttons: [['Snapshot', (c) => c.getSnapshot()], ['Snapshot latest', (c) => c.getSnapshot('latest')]],",
  props: {
    streaming: { source: ticker, maxPoints: 8 },
    onEvent: 'war-snapshot-taken',
    buttons: [
      ['Snapshot', (c) => c.getSnapshot()],
      ['Snapshot latest', (c) => c.getSnapshot('latest')],
    ],
  },
});
