import { barChartExample, many } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A20-F16',
  title: 'Web worker offloading',
  description: 'Web worker offloading.',
  expectedBehavior: 'Binning of 200000 values runs off the main thread.',
  code: "  data: many(200000), pipeline: { binning: { count: 30 }, worker: { enabled: true, minRows: 1000, timeout: 5000 } }, onEvent: 'war-worker-task',",
  props: {
    data: many(200000),
    pipeline: {
      binning: { count: 30 },
      worker: { enabled: true, minRows: 1000, timeout: 5000 },
    },
    onEvent: 'war-worker-task',
  },
});
