import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A21-F24',
  title: 'Late and duplicate records',
  description: 'Late and duplicate records.',
  expectedBehavior: 'Duplicates are summed and very late records are dropped.',
  code: "  data: [{ month: 'a', sales: 10, at: 1000 }], streaming: { ordering: 'timestamp', duplicatePolicy: 'sum', maxLatenessMs: 500, window: { duration: 60000, timeField: 'at' } }, onEvent: 'war-late-record-dropped', buttons: [['Duplicate a', (c) => c.appendData({ month: 'a', sales: 5, at: 1100 })], ['Newer b', (c) => c.appendData({ month: 'b', sales: 20, at: 3000 })], ['Late c', (c) => c.appendData({ month: 'c', sales: 7, at: 100 })]],",
  props: {
    data: [{ month: 'a', sales: 10, at: 1000 }],
    streaming: {
      ordering: 'timestamp',
      duplicatePolicy: 'sum',
      maxLatenessMs: 500,
      window: { duration: 60000, timeField: 'at' },
    },
    onEvent: 'war-late-record-dropped',
    buttons: [
      ['Duplicate a', (c) => c.appendData({ month: 'a', sales: 5, at: 1100 })],
      ['Newer b', (c) => c.appendData({ month: 'b', sales: 20, at: 3000 })],
      ['Late c', (c) => c.appendData({ month: 'c', sales: 7, at: 100 })],
    ],
  },
});
