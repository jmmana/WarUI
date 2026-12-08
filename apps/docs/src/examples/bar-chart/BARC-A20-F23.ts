import { barChartExample, many } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A20-F23',
  title: 'Non-blocking export',
  description: 'Non-blocking export.',
  expectedBehavior: 'A large CSV is built in slices with progress.',
  code: "  data: many(20000), pipeline: { virtualization: { enabled: true } }, onEvent: 'war-export-progress', buttons: [['Export CSV', (c) => c.exportDataAsync({ chunkSize: 1000 })]],",
  props: {
    data: many(20000),
    pipeline: { virtualization: { enabled: true } },
    onEvent: 'war-export-progress',
    buttons: [['Export CSV', (c) => c.exportDataAsync({ chunkSize: 1000 })]],
  },
});
